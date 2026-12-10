import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Crosshair,
  Droplets,
  Lightbulb,
  Mic,
  Square,
  Trash2,
  Truck,
  Construction,
  ThumbsUp,
} from 'lucide-react';
import { CivicIssue, IssueCategory, IssueCondition, IssueSeverity, User } from '../types';
import {
  BENGALURU_WARDS,
  CATEGORY_BY_ID,
  distanceInMeters,
  getWardCoordinates,
  ISSUE_CATEGORIES,
} from '../constants/bengaluru';
import {
  blobToDataUrl,
  compressImageToDataUrl,
  createIssue,
  toggleUpvote,
} from '../utils/storage';
import { useLanguage } from '../i18n/LanguageContext';
import { BengaluruMap } from './BengaluruMap';

interface ReportIssueFormProps {
  currentUser: User;
  existingIssues: CivicIssue[];
  onIssueCreated: (issue: CivicIssue) => void;
  onSelectExistingIssue: (issue: CivicIssue) => void;
}

const CATEGORY_ICONS: Record<IssueCategory, typeof Construction> = {
  roads_potholes: Construction,
  garbage_waste: Truck,
  streetlights_electrical: Lightbulb,
  water_drainage: Droplets,
};

export function ReportIssueForm({
  currentUser,
  existingIssues,
  onIssueCreated,
  onSelectExistingIssue,
}: ReportIssueFormProps) {
  const { t } = useLanguage();
  const initialCoords = getWardCoordinates(currentUser.ward);

  const [category, setCategory] = useState<IssueCategory | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState<IssueSeverity>('standard');
  const [condition, setCondition] = useState<IssueCondition>('worsening');
  const [ward, setWard] = useState(currentUser.ward || BENGALURU_WARDS[0].name);
  const [landmark, setLandmark] = useState('');
  const [coords, setCoords] = useState<{ lat: number; lng: number }>({
    lat: initialCoords[0],
    lng: initialCoords[1],
  });
  const [flyToCoords, setFlyToCoords] = useState<[number, number] | null>(null);
  const [gpsStatus, setGpsStatus] = useState<string>('');
  const [locatingGps, setLocatingGps] = useState(false);

  // Photo evidence
  const [photoDataUrl, setPhotoDataUrl] = useState<string>('');
  const [processingPhoto, setProcessingPhoto] = useState(false);

  // Voice note recorder
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSec, setRecordingSec] = useState(0);
  const [voiceNoteDataUrl, setVoiceNoteDataUrl] = useState<string | undefined>(undefined);
  const [voiceNoteDuration, setVoiceNoteDuration] = useState<number>(0);
  const [micError, setMicError] = useState<string>('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const recordingTimerRef = useRef<number | null>(null);
  const recordingStartRef = useRef<number>(0);

  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Clean up mic stream on unmount
  useEffect(() => {
    return () => {
      if (recordingTimerRef.current) window.clearInterval(recordingTimerRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  // Nearby potential duplicate detection (within 250m & same category & still open)
  const nearbyDuplicates = useMemo(() => {
    if (!category) return [];
    return existingIssues.filter((issue) => {
      if (issue.category !== category) return false;
      if (issue.status === 'verified_fixed') return false;
      const dist = distanceInMeters(coords.lat, coords.lng, issue.latitude, issue.longitude);
      return dist <= 250;
    });
  }, [category, coords, existingIssues]);

  const handleWardChange = (nextWard: string) => {
    setWard(nextWard);
    const [lat, lng] = getWardCoordinates(nextWard);
    setCoords({ lat, lng });
    setFlyToCoords([lat, lng]);
    setGpsStatus(`Map centered on ${nextWard}. Click or drag the pin for exact street spot.`);
  };

  const handleAutoDetectGps = () => {
    setGpsStatus('');
    if (!navigator.geolocation) {
      setGpsStatus('Browser GPS is unavailable. Click directly on the Bengaluru map to drop a pin.');
      return;
    }
    setLocatingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        setCoords({ lat, lng });
        setFlyToCoords([lat, lng]);
        setLocatingGps(false);
        setGpsStatus('GPS coordinates captured. Drag the map pin if you want to refine the spot.');
      },
      () => {
        setLocatingGps(false);
        setGpsStatus(
          'Location permission denied or unavailable. Click anywhere on the map to pin the exact location.'
        );
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError('');
    setProcessingPhoto(true);
    try {
      const compressed = await compressImageToDataUrl(file, 1024, 0.76);
      setPhotoDataUrl(compressed);
    } catch {
      setFormError('Could not read the selected photo. Please upload a JPG, PNG, or WebP image.');
    } finally {
      setProcessingPhoto(false);
    }
  };

  const startRecording = async () => {
    setMicError('');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicError('Voice recording is not supported in this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      audioChunksRef.current = [];

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : '';

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = async () => {
        const finalType = recorder.mimeType || 'audio/webm';
        const blob = new Blob(audioChunksRef.current, { type: finalType });
        const elapsed = Math.max(1, Math.round((Date.now() - recordingStartRef.current) / 1000));
        try {
          const dataUrl = await blobToDataUrl(blob);
          setVoiceNoteDataUrl(dataUrl);
          setVoiceNoteDuration(elapsed);
        } catch {
          setMicError('Could not save the recorded audio note.');
        } finally {
          stream.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
        }
      };

      recordingStartRef.current = Date.now();
      setRecordingSec(0);
      setIsRecording(true);
      recorder.start();

      recordingTimerRef.current = window.setInterval(() => {
        const secs = Math.floor((Date.now() - recordingStartRef.current) / 1000);
        setRecordingSec(secs);
        // Auto-stop at 60 seconds to keep localStorage lean
        if (secs >= 60 && mediaRecorderRef.current?.state === 'recording') {
          stopRecording();
        }
      }, 250);
    } catch {
      setMicError(
        'Microphone access was blocked. Allow microphone permission to attach a voice note, or submit with photo and text.'
      );
    }
  };

  const stopRecording = () => {
    if (recordingTimerRef.current) {
      window.clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const clearVoiceNote = () => {
    setVoiceNoteDataUrl(undefined);
    setVoiceNoteDuration(0);
    setRecordingSec(0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!category) {
      setFormError('Please select an issue category.');
      return;
    }
    if (title.trim().length < 5) {
      setFormError('Enter a clear issue title (at least 5 characters).');
      return;
    }
    if (description.trim().length < 10) {
      setFormError('Provide a short description of the problem (at least 10 characters).');
      return;
    }
    if (!landmark.trim()) {
      setFormError('Specify the nearest street, cross road, or landmark.');
      return;
    }
    if (!photoDataUrl) {
      setFormError('Photo evidence is required so authorities and neighbours can verify the issue.');
      return;
    }
    if (isRecording) {
      setFormError('Please stop your active voice recording before submitting.');
      return;
    }

    setSubmitting(true);
    const res = createIssue({
      title,
      description,
      category,
      severity,
      condition,
      ward,
      landmark,
      latitude: coords.lat,
      longitude: coords.lng,
      beforePhotoDataUrl: photoDataUrl,
      voiceNoteDataUrl,
      voiceNoteDurationSec: voiceNoteDataUrl ? voiceNoteDuration : undefined,
      reporter: currentUser,
    });
    setSubmitting(false);

    if (!res.ok) {
      setFormError(res.error);
      return;
    }

    onIssueCreated(res.issue);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="font-display text-xl font-bold text-slate-900">{t.reportForm.heading}</h2>
        <p className="mt-1 text-sm text-slate-600">{t.reportForm.subheading}</p>
      </div>

      {formError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {formError}
        </div>
      )}

      {/* 1. Interactive Category Selector Cards */}
      <div>
        <label className="block text-sm font-semibold text-slate-900 mb-3">
          {t.reportForm.step1} <span className="text-red-600">*</span>
        </label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ISSUE_CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.id];
            const selected = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`flex flex-col items-start rounded-xl border p-4 text-left transition-colors ${
                  selected
                    ? 'border-slate-900 bg-[#1E293B] text-white'
                    : 'border-slate-200 bg-white text-slate-900 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <Icon
                    className={`h-5 w-5 ${selected ? 'text-emerald-400' : 'text-slate-700'}`}
                  />
                  <span
                    className={`font-mono text-[11px] font-semibold ${
                      selected ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {cat.agencyCode}
                  </span>
                </div>
                <span className="mt-3 font-display text-sm font-bold leading-snug">
                  {t.categories[cat.id].label}
                </span>
                <span
                  className={`mt-1 text-xs leading-relaxed ${
                    selected ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  {t.categories[cat.id].description}
                </span>
              </button>
            );
          })}
        </div>
        {category && (
          <p className="mt-2 text-xs text-slate-600">
            {t.reportForm.autoRoutedDept}:{' '}
            <span className="font-semibold text-slate-900">
              {CATEGORY_BY_ID[category].department}
            </span>
          </p>
        )}
      </div>

      {/* 2. Issue Details & Urgency */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <h3 className="text-sm font-semibold text-slate-900">{t.reportForm.step2}</h3>

          <div>
            <label htmlFor="issue-title" className="block text-xs font-medium text-slate-700 mb-1">
              {t.reportForm.issueTitle} <span className="text-red-600">*</span>
            </label>
            <input
              id="issue-title"
              type="text"
              required
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.reportForm.issueTitlePlaceholder}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-800/15"
            />
          </div>

          <div>
            <label
              htmlFor="issue-description"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              {t.reportForm.description} <span className="text-red-600">*</span>
            </label>
            <textarea
              id="issue-description"
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t.reportForm.descriptionPlaceholder}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-800/15"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 mb-1.5">
              {t.reportForm.urgency}
            </span>
            <div className="grid grid-cols-3 gap-2 rounded-lg bg-slate-100 p-1">
              {(['standard', 'high', 'emergency'] as IssueSeverity[]).map((sevId) => (
                <button
                  key={sevId}
                  type="button"
                  onClick={() => setSeverity(sevId)}
                  className={`rounded-md py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    severity === sevId
                      ? sevId === 'emergency'
                        ? 'bg-red-600 text-white shadow-xs'
                        : sevId === 'high'
                          ? 'bg-amber-600 text-white shadow-xs'
                          : 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t.severity[sevId]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 mb-1.5">
              {t.reportForm.conditionLabel}
            </span>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 rounded-lg bg-slate-100 p-1">
              {(['minor', 'worsening', 'severe_hazard'] as IssueCondition[]).map((condId) => (
                <button
                  key={condId}
                  type="button"
                  onClick={() => setCondition(condId)}
                  className={`rounded-md py-2 px-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    condition === condId
                      ? condId === 'severe_hazard'
                        ? 'bg-red-600 text-white shadow-xs'
                        : condId === 'worsening'
                          ? 'bg-amber-600 text-white shadow-xs'
                          : 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t.condition[condId].shortLabel}
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-[11px] text-slate-500">{t.reportForm.priorityHint}</p>
          </div>
        </div>

        {/* 3. Multimodal Evidence: Photo + Voice Note */}
        <div className="space-y-4 lg:col-span-5">
          <h3 className="text-sm font-semibold text-slate-900">{t.reportForm.step3}</h3>

          {/* Photo Evidence */}
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-800">
                {t.reportForm.streetPhoto} <span className="text-red-600">*</span>
              </span>
              {photoDataUrl && (
                <button
                  type="button"
                  onClick={() => setPhotoDataUrl('')}
                  className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {t.reportForm.remove}
                </button>
              )}
            </div>

            {photoDataUrl ? (
              <div className="overflow-hidden rounded-lg border border-slate-200">
                <img
                  src={photoDataUrl}
                  alt="Uploaded civic issue preview"
                  className="h-44 w-full object-cover"
                />
              </div>
            ) : (
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-7 text-center transition-colors hover:border-slate-400 hover:bg-slate-100/70">
                <Camera className="h-6 w-6 text-slate-500" />
                <span className="mt-2 text-xs font-semibold text-slate-800">
                  {processingPhoto ? 'Compressing photo...' : 'Upload or Capture Photo'}
                </span>
                <span className="mt-0.5 text-[11px] text-slate-500">
                  JPG, PNG, or WebP · Saved securely offline
                </span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handlePhotoUpload}
                  className="sr-only"
                />
              </label>
            )}
          </div>

          {/* Voice Note Recorder */}
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-800">
                Voice Note (Optional · Kannada / English / Hindi)
              </span>
              {voiceNoteDataUrl && (
                <button
                  type="button"
                  onClick={clearVoiceNote}
                  className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              )}
            </div>

            {micError && <p className="mb-2 text-xs text-red-600">{micError}</p>}

            {voiceNoteDataUrl ? (
              <div className="space-y-2">
                <audio controls src={voiceNoteDataUrl} className="h-10 w-full" />
                <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                  Saved voice recording ({voiceNoteDuration}s) · Persists across page refreshes
                </p>
              </div>
            ) : isRecording ? (
              <div className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-red-700">
                  <Mic className="h-4 w-4" />
                  <span>Recording voice note...</span>
                  <span className="font-mono tabular-nums">{recordingSec}s / 60s</span>
                </div>
                <button
                  type="button"
                  onClick={stopRecording}
                  className="inline-flex items-center gap-1.5 rounded-md bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                >
                  <Square className="h-3 w-3 fill-current" />
                  Stop
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={startRecording}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50"
              >
                <Mic className="h-4 w-4 text-slate-600" />
                Record Voice Note (Up to 60s)
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 4. Location & Pin Drop */}
      <div className="space-y-4 border-t border-slate-200 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              4. Bengaluru Ward &amp; Exact GPS Pin
            </h3>
            <p className="text-xs text-slate-500">
              Select your ward, auto-detect GPS, or click/drag the pin directly on the map.
            </p>
          </div>
          <button
            type="button"
            disabled={locatingGps}
            onClick={handleAutoDetectGps}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap"
          >
            <Crosshair className="h-3.5 w-3.5 text-emerald-700" />
            {locatingGps ? 'Detecting GPS...' : 'Auto-Detect My GPS Location'}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="report-ward" className="block text-xs font-medium text-slate-700 mb-1">
              Bengaluru Ward / Locality <span className="text-red-600">*</span>
            </label>
            <select
              id="report-ward"
              value={ward}
              onChange={(e) => handleWardChange(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-slate-800 focus:outline-none"
            >
              {BENGALURU_WARDS.map((w) => (
                <option key={w.name} value={w.name}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="report-landmark"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Street Name / Nearest Landmark <span className="text-red-600">*</span>
            </label>
            <input
              id="report-landmark"
              type="text"
              required
              value={landmark}
              onChange={(e) => setLandmark(e.target.value)}
              placeholder="e.g. Opposite Metro Pillar 42, 12th Main"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-800 focus:outline-none"
            />
          </div>
        </div>

        {gpsStatus && <p className="text-xs text-slate-600">{gpsStatus}</p>}

        <BengaluruMap
          pickerMode
          pickedCoords={coords}
          onPickCoords={(lat, lng) => setCoords({ lat, lng })}
          flyToCoords={flyToCoords}
          heightClass="h-[320px]"
          zoom={14}
        />

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>Tip: Click anywhere on the map or drag the dark pin to fine-tune location.</span>
          <span className="font-mono tabular-nums text-slate-700">
            Selected Pin: {coords.lat.toFixed(6)}, {coords.lng.toFixed(6)}
          </span>
        </div>

        {/* Nearby Duplicate Alert */}
        {nearbyDuplicates.length > 0 && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div className="flex-1">
                <p className="text-xs font-semibold text-amber-900">
                  Similar open issue reported within 250m — prevent duplicates by upvoting instead
                </p>
                <div className="mt-2.5 space-y-2">
                  {nearbyDuplicates.slice(0, 2).map((dup) => (
                    <div
                      key={dup.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-white px-3 py-2 text-xs"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectExistingIssue(dup)}
                        className="font-semibold text-slate-900 hover:underline text-left"
                      >
                        {dup.id} · {dup.title} ({dup.landmark})
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleUpvote(dup.id, currentUser.id)}
                        className="inline-flex items-center gap-1 rounded-md bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-slate-800"
                      >
                        <ThumbsUp className="h-3 w-3" />
                        Upvote ({dup.upvotes.length})
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Submit */}
      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 pt-5">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-lg bg-[#1E293B] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-60"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {submitting ? 'Submitting Report...' : 'Submit Civic Issue Report'}
        </button>
      </div>
    </form>
  );
}
