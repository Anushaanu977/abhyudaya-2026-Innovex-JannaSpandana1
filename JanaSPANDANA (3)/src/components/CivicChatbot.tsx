import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Globe,
  MessageCircle,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import { CivicIssue, User } from '../types';
import { BENGALURU_WARDS } from '../constants/bengaluru';
import { useLanguage } from '../i18n/LanguageContext';
import { Language, TRANSLATIONS } from '../i18n/translations';

const CHAT_STORAGE_KEY = 'janaspandana_chat_v1';

interface ChatAction {
  type: 'open_report' | 'open_signin' | 'open_issue' | 'scroll_map' | 'switch_lang';
  label: string;
  issueId?: string;
  targetLang?: Language;
}

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  timestamp: string;
  action?: ChatAction;
}

interface CivicChatbotProps {
  issues: CivicIssue[];
  currentUser: User | null;
  onSelectIssue: (issue: CivicIssue) => void;
  onTriggerReport: () => void;
  onTriggerSignIn: () => void;
  onTriggerLiveMap: () => void;
}

function containsKannada(text: string): boolean {
  return /[\u0C80-\u0CFF]/.test(text);
}

function generateAssistantReply(
  rawQuery: string,
  activeLang: Language,
  issues: CivicIssue[],
  currentUser: User | null
): { text: string; action?: ChatAction } {
  const query = rawQuery.trim();
  const lower = query.toLowerCase();
  const replyLang: Language = containsKannada(query) ? 'kn' : activeLang;
  const tr = TRANSLATIONS[replyLang];

  // 1. Language switch request
  if (
    lower.includes('kannada') ||
    lower.includes('ಕನ್ನಡ') && (lower.includes('ಬದಲ') || lower.includes('switch') || lower.includes('language'))
  ) {
    return {
      text: 'ಖಂಡಿತ! ವೆಬ್‌ಸೈಟ್ ಭಾಷೆಯನ್ನು ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಲು ಕೆಳಗಿನ ಬಟನ್ ಒತ್ತಿರಿ.',
      action: { type: 'switch_lang', label: 'ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಿ', targetLang: 'kn' },
    };
  }
  if (lower.includes('english') && (lower.includes('switch') || lower.includes('change') || lower.includes('language'))) {
    return {
      text: 'Sure! Click below to switch the website language to English.',
      action: { type: 'switch_lang', label: 'Switch to English', targetLang: 'en' },
    };
  }

  // 2. Ticket / Issue ID lookup (e.g., BLR-2026-0001)
  const idMatch = query.match(/BLR-\d{4}-\d{3,5}/i);
  if (idMatch) {
    const code = idMatch[0].toUpperCase();
    const found = issues.find((i) => i.id.toUpperCase() === code);
    if (found) {
      const statusText = tr.status[found.status];
      return {
        text:
          replyLang === 'kn'
            ? `ದೂರು ${found.id}: "${found.title}"\n• ಸ್ಥಿತಿ: ${statusText}\n• ವಾರ್ಡ್: ${found.ward}\n• ಇಲಾಖೆ: ${found.department}\n• ಅಪ್‌ವೋಟ್‌ಗಳು: ${found.upvotes.length}`
            : `Ticket ${found.id}: "${found.title}"\n• Status: ${statusText}\n• Ward: ${found.ward}\n• Department: ${found.department}\n• Community Upvotes: ${found.upvotes.length}`,
        action: {
          type: 'open_issue',
          label: `${tr.chatbot.actionOpenIssue} (${found.id})`,
          issueId: found.id,
        },
      };
    }
    return {
      text:
        replyLang === 'kn'
          ? `ದೂರು ಸಂಖ್ಯೆ ${code} ಕಂಡುಬಂದಿಲ್ಲ. ದಯವಿಟ್ಟು ಸಂಖ್ಯೆಯನ್ನು ಪರಿಶೀಲಿಸಿ ಅಥವಾ ಸಾರ್ವಜನಿಕ ಫೀಡ್‌ನಲ್ಲಿ ಹುಡುಕಿ.`
          : `I could not find ticket ${code} in local records. Please verify the ticket ID or browse the live feed.`,
    };
  }

  // 3. Live Bengaluru statistics
  if (
    lower.includes('stat') ||
    lower.includes('count') ||
    lower.includes('how many') ||
    lower.includes('summary') ||
    lower.includes('ಅಂಕಿಅಂಶ') ||
    lower.includes('ಎಷ್ಟು') ||
    lower.includes('ಸ್ಥಿತಿಗತಿ')
  ) {
    const total = issues.length;
    const active = issues.filter(
      (i) => i.status === 'reported' || i.status === 'in_progress' || i.status === 'reopened'
    ).length;
    const pending = issues.filter((i) => i.status === 'pending_verification').length;
    const verified = issues.filter((i) => i.status === 'verified_fixed').length;

    if (total === 0) {
      return {
        text:
          replyLang === 'kn'
            ? `ಪ್ರಸ್ತುತ ಬೆಂಗಳೂರು ಲೈವ್ ಅಂಕಿಅಂಶ:\n• ಒಟ್ಟು ದೂರುಗಳು: 0\n• ಪ್ರಗತಿಯಲ್ಲಿದೆ: 0\n• ಪರಿಶೀಲನೆಗೆ ಬಾಕಿ: 0\n• ಪರಿಶೀಲಿಸಿ ಪರಿಹರಿಸಲಾಗಿದೆ: 0\n\nನೀವೇ ಮೊದಲ ನಾಗರಿಕ ಸಮಸ್ಯೆಯನ್ನು ದಾಖಲಿಸಬಹುದು!`
            : `Current Bengaluru Live Stats:\n• Total Reported: 0\n• Active / In Progress: 0\n• Awaiting Verification: 0\n• Verified Fixed: 0\n\nNo issues have been logged yet — you can be the first to report one!`,
        action: {
          type: currentUser?.role === 'citizen' ? 'open_report' : 'open_signin',
          label: currentUser?.role === 'citizen' ? tr.chatbot.actionReport : tr.chatbot.actionSignIn,
        },
      };
    }

    return {
      text:
        replyLang === 'kn'
          ? `ಬೆಂಗಳೂರು ಲೈವ್ ಅಂಕಿಅಂಶ:\n• ಒಟ್ಟು ದೂರುಗಳು: ${total}\n• ಸಕ್ರಿಯ / ಪ್ರಗತಿಯಲ್ಲಿದೆ: ${active}\n• ಪರಿಶೀಲನೆಗೆ ಬಾಕಿ: ${pending}\n• ಪರಿಶೀಲಿಸಿ ಪರಿಹರಿಸಲಾಗಿದೆ: ${verified}`
          : `Live Bengaluru Accountability Stats:\n• Total Reported: ${total}\n• Active / In Progress: ${active}\n• Awaiting Citizen Verification: ${pending}\n• Verified Fixed: ${verified}`,
      action: { type: 'scroll_map', label: tr.chatbot.actionLiveMap },
    };
  }

  // 4. Ward-specific lookup
  const matchedWard = BENGALURU_WARDS.find((w) => {
    const baseName = w.name.split('(')[0].trim().toLowerCase();
    return baseName.length >= 4 && lower.includes(baseName);
  });
  if (matchedWard) {
    const wardIssues = issues.filter((i) => i.ward === matchedWard.name);
    const verifiedCount = wardIssues.filter((i) => i.status === 'verified_fixed').length;
    return {
      text:
        replyLang === 'kn'
          ? `${matchedWard.name} ವಾರ್ಡ್‌ನಲ್ಲಿ ಪ್ರಸ್ತುತ ${wardIssues.length} ದೂರುಗಳು ದಾಖಲಾಗಿವೆ (${verifiedCount} ಪರಿಶೀಲಿಸಿ ಪರಿಹರಿಸಲಾಗಿದೆ).`
          : `${matchedWard.name} currently has ${wardIssues.length} reported ${
              wardIssues.length === 1 ? 'issue' : 'issues'
            } (${verifiedCount} verified fixed).`,
      action: {
        type: wardIssues.length > 0 ? 'scroll_map' : currentUser?.role === 'citizen' ? 'open_report' : 'open_signin',
        label:
          wardIssues.length > 0
            ? tr.chatbot.actionLiveMap
            : currentUser?.role === 'citizen'
              ? tr.chatbot.actionReport
              : tr.chatbot.actionSignIn,
      },
    };
  }

  // 5. Department / Civic Agency guidance (BBMP, BESCOM, BWSSB)
  if (
    lower.includes('bbmp') ||
    lower.includes('bescom') ||
    lower.includes('bwssb') ||
    lower.includes('pothole') ||
    lower.includes('road') ||
    lower.includes('garbage') ||
    lower.includes('waste') ||
    lower.includes('streetlight') ||
    lower.includes('light') ||
    lower.includes('water') ||
    lower.includes('drain') ||
    lower.includes('sewage') ||
    lower.includes('raste') ||
    lower.includes('kasa') ||
    lower.includes('neeru') ||
    lower.includes('ರಸ್ತೆ') ||
    lower.includes('ಗುಂಡಿ') ||
    lower.includes('ಕಸ') ||
    lower.includes('ಬೀದಿ ದೀಪ') ||
    lower.includes('ವಿದ್ಯುತ್') ||
    lower.includes('ನೀರು') ||
    lower.includes('ಚರಂಡಿ')
  ) {
    return {
      text:
        replyLang === 'kn'
          ? `ಬೆಂಗಳೂರು ಇಲಾಖಾ ಮಾರ್ಗದರ್ಶಿ:\n• ರಸ್ತೆ ಮತ್ತು ಗುಂಡಿಗಳು / ಕಸ → BBMP (ಸಹಾಯವಾಣಿ: 1533)\n• ಬೀದಿ ದೀಪ ಮತ್ತು ವಿದ್ಯುತ್ → BESCOM (ಸಹಾಯವಾಣಿ: 1912)\n• ನೀರು ಸೋರಿಕೆ ಮತ್ತು ಒಳಚರಂಡಿ → BWSSB (ಸಹಾಯವಾಣಿ: 1916)\n\nಜನಸ್ಪಂದನದಲ್ಲಿ ವಿಭಾಗ ಆಯ್ಕೆಮಾಡಿದಾಗ ದೂರು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಸರಿಯಾದ ಇಲಾಖೆಗೆ ತಲುಪುತ್ತದೆ.`
          : `Bengaluru Department Routing & Helplines:\n• Roads, Potholes & Garbage → BBMP (Helpline: 1533)\n• Streetlights & Electrical Hazards → BESCOM (Helpline: 1912)\n• Water Leakage & Blocked Drains → BWSSB (Helpline: 1916)\n\nWhen you submit a report on Janaspandana, it automatically routes to the matching department queue.`,
      action: {
        type: currentUser?.role === 'citizen' ? 'open_report' : 'open_signin',
        label: currentUser?.role === 'citizen' ? tr.chatbot.actionReport : tr.chatbot.actionSignIn,
      },
    };
  }

  // 6. How to report an issue
  if (
    lower.includes('report') ||
    lower.includes('how to') ||
    lower.includes('submit') ||
    lower.includes('complaint') ||
    lower.includes('voice') ||
    lower.includes('gps') ||
    lower.includes('ದೂರು') ||
    lower.includes('ದಾಖಲಿಸ') ||
    lower.includes('ಹೇಗೆ')
  ) {
    return {
      text:
        replyLang === 'kn'
          ? `ಜನಸ್ಪಂದನದಲ್ಲಿ ದೂರು ದಾಖಲಿಸುವ 4 ಸುಲಭ ಹಂತಗಳು:\n1. ನಾಗರಿಕ ಖಾತೆಯಲ್ಲಿ ಸೈನ್ ಇನ್ / OTP ನೋಂದಣಿ ಮಾಡಿ.\n2. ವಿಭಾಗ ಆಯ್ಕೆಮಾಡಿ (ರಸ್ತೆ, ಕಸ, ಬೀದಿ ದೀಪ ಅಥವಾ ನೀರು).\n3. ಸ್ಥಳದ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಮತ್ತು ಬೇಕಿದ್ದರೆ ಕನ್ನಡ/ಇಂಗ್ಲಿಷ್ ಧ್ವನಿ ಸಂದೇಶ ರೆಕಾರ್ಡ್ ಮಾಡಿ.\n4. GPS ಪತ್ತೆಹಚ್ಚಿ ಅಥವಾ ನಕ್ಷೆಯಲ್ಲಿ ಪಿನ್ ಇರಿಸಿ ಸಲ್ಲಿಸಿ.`
          : `How to report an issue on Janaspandana:\n1. Sign up or sign in as a Citizen using 6-digit OTP verification.\n2. Open "Report New Issue" and pick the category (BBMP, BESCOM, or BWSSB).\n3. Upload a clear street photo and optionally record a voice note.\n4. Auto-detect GPS or drop a pin on the Bengaluru map and submit.`,
      action: {
        type: currentUser?.role === 'citizen' ? 'open_report' : 'open_signin',
        label: currentUser?.role === 'citizen' ? tr.chatbot.actionReport : tr.chatbot.actionSignIn,
      },
    };
  }

  // 7. Citizen proof-of-work verification
  if (
    lower.includes('verify') ||
    lower.includes('verification') ||
    lower.includes('proof') ||
    lower.includes('reopen') ||
    lower.includes('ಪರಿಶೀಲನೆ') ||
    lower.includes('ಮರು-ತೆರೆ') ||
    lower.includes('ಪುರಾವೆ')
  ) {
    return {
      text:
        replyLang === 'kn'
          ? `ನಾಗರಿಕ ಪರಿಶೀಲನೆ ಪ್ರಕ್ರಿಯೆ:\nಅಧಿಕಾರಿಗಳು ದುರಸ್ತಿ ಮುಗಿಸಿದ ನಂತರ 'ನಂತರದ ಫೋಟೋ' ಅಪ್‌ಲೋಡ್ ಮಾಡುತ್ತಾರೆ. ಆಗ ದೂರು 'ಪರಿಶೀಲನೆಗೆ ಬಾಕಿ' ಸ್ಥಿತಿಗೆ ಬರುತ್ತದೆ. ನಾಗರಿಕರು ಮೊದಲು ಮತ್ತು ನಂತರದ ಫೋಟೋ ಹೋಲಿಸಿ 'ಪರಿಹರಿಸಲಾಗಿದೆ' ಎಂದು ದೃಢೀಕರಿಸಬಹುದು ಅಥವಾ ಕೆಲಸ ಸರಿಯಾಗಿಲ್ಲದಿದ್ದರೆ ತಕ್ಷಣ 'ಮರು-ತೆರೆಯಿರಿ' ಒತ್ತಬಹುದು.`
          : `How Citizen Proof-of-Work Verification works:\nWhen a ward officer finishes repairs, they must upload an after-repair photo. The ticket moves to "Pending Verification", allowing citizens to compare Before vs. After photos and either click "Confirm Fixed" or "Reopen Issue" if the work is incomplete.`,
    };
  }

  // 7b. Community support & priority calculation
  if (
    lower.includes('priority') ||
    lower.includes('prioriti') ||
    lower.includes('support') ||
    lower.includes('neighbour') ||
    lower.includes('neighbor') ||
    lower.includes('condition') ||
    lower.includes('severity') ||
    lower.includes('ಆದ್ಯತೆ') ||
    lower.includes('ಬೆಂಬಲ') ||
    lower.includes('ನೆರೆಹೊರೆ')
  ) {
    return {
      text:
        replyLang === 'kn'
          ? `ಸಮುದಾಯದ ಆದ್ಯತೆ ಹೇಗೆ ನಿರ್ಧಾರವಾಗುತ್ತದೆ:\n• ನೆರೆಹೊರೆಯವರ ಬೆಂಬಲ: ಒಂದೇ ಪ್ರದೇಶದ ನಾಗರಿಕರು ದೂರಿಗೆ 'ಬೆಂಬಲ' ನೀಡಿದಂತೆ ಆದ್ಯತೆ ಹೆಚ್ಚುತ್ತದೆ.\n• ತೀವ್ರತೆ: ಸಾಮಾನ್ಯ, ಹೆಚ್ಚಿನ ಅಥವಾ ತುರ್ತು ಅಪಾಯ.\n• ಸಮಸ್ಯೆಯ ಸ್ಥಿತಿ: ಆರಂಭಿಕ ಹಂತ, ಹದಗೆಡುತ್ತಿದೆ ಅಥವಾ ತೀವ್ರ ಅಪಾಯ.\n\nಈ ಮೂರು ಅಂಶಗಳ ಆಧಾರದ ಮೇಲೆ ಅತಿ ತುರ್ತು ದೂರುಗಳು ಫೀಡ್ ಮತ್ತು ಅಧಿಕಾರಿಗಳ ಪಟ್ಟಿಯಲ್ಲಿ ಮೊದಲು ಕಾಣಿಸುತ್ತವೆ.`
          : `How Community Prioritization works:\n• Neighbour Support: When local residents click "Support" on a reported issue, its priority rises.\n• Severity: Standard, High, or Emergency Hazard.\n• Problem Condition: Early Stage, Worsening, or Severe Hazard.\n\nComplaints are automatically ranked by neighbour support, severity, and condition so authorities fix the most urgent street problems first.`,
      action: { type: 'scroll_map', label: tr.chatbot.actionLiveMap },
    };
  }

  // 8. OTP & Login help
  if (
    lower.includes('otp') ||
    lower.includes('login') ||
    lower.includes('sign') ||
    lower.includes('password') ||
    lower.includes('ಓಟಿಪಿ') ||
    lower.includes('ಲಾಗಿನ್')
  ) {
    return {
      text:
        replyLang === 'kn'
          ? `OTP ಸಹಾಯ: ನೋಂದಣಿ ಅಥವಾ OTP ಲಾಗಿನ್ ಮಾಡುವಾಗ, 6-ಅಂಕಿಯ ಪರಿಶೀಲನಾ ಕೋಡ್ ಪರದೆಯ ಮೇಲ್ಭಾಗದ ಬ್ಯಾನರ್‌ನಲ್ಲಿ ತಕ್ಷಣ ಕಾಣಿಸುತ್ತದೆ. ಅಲ್ಲಿರುವ 'ನಕಲಿಸಿ' (Copy) ಬಟನ್ ಬಳಸಿ ಕೋಡ್ ನಮೂದಿಸಬಹುದು.`
          : `OTP Login Help: When you click "Send Verification OTP" or "Send Login OTP", a simulated SMS/Email toast banner immediately appears at the top of the screen with your 6-digit code and a quick Copy button.`,
      action: !currentUser ? { type: 'open_signin', label: tr.chatbot.actionSignIn } : undefined,
    };
  }

  // 9. Greetings
  if (
    lower === 'hi' ||
    lower === 'hello' ||
    lower.includes('namaskara') ||
    lower.includes('namaste') ||
    lower.includes('ನಮಸ್ಕಾರ') ||
    lower.includes('ಹಲೋ')
  ) {
    return {
      text: tr.chatbot.greeting,
    };
  }

  // 10. Helpful default fallback
  return {
    text:
      replyLang === 'kn'
        ? `ನಾನು ನಿಮಗೆ ಈ ವಿಷಯಗಳಲ್ಲಿ ಸಹಾಯ ಮಾಡಬಲ್ಲೆ:\n• ದೂರು ದಾಖಲಿಸುವ ವಿಧಾನ ("ದೂರು ದಾಖಲಿಸುವುದು ಹೇಗೆ?")\n• ಲೈವ್ ಬೆಂಗಳೂರು ಅಂಕಿಅಂಶ ("ಬೆಂಗಳೂರು ಲೈವ್ ಅಂಕಿಅಂಶ")\n• ದೂರು ಸಂಖ್ಯೆ ಪರಿಶೀಲನೆ (ಉದಾ: "BLR-2026-0001")\n• BBMP, BESCOM, BWSSB ಸಹಾಯವಾಣಿ ಮತ್ತು ವಾರ್ಡ್ ಮಾಹಿತಿ`
        : `I can help you with:\n• Step-by-step reporting ("How to report an issue?")\n• Live Bengaluru stats ("Live Bengaluru stats")\n• Ticket status lookup (type any ID like "BLR-2026-0001")\n• Ward lookups (e.g. "Indiranagar" or "Whitefield") & BBMP/BESCOM/BWSSB helplines`,
  };
}

function loadSavedMessages(): ChatMessage[] {
  try {
    const raw = localStorage.getItem(CHAT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ChatMessage[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore storage read errors
  }
  return [];
}

export function CivicChatbot({
  issues,
  currentUser,
  onSelectIssue,
  onTriggerReport,
  onTriggerSignIn,
  onTriggerLiveMap,
}: CivicChatbotProps) {
  const { lang, t, setLang, toggleLang } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => loadSavedMessages());
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages.slice(-40)));
    } catch {
      // Ignore quota errors
    }
  }, [messages]);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const now = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const userMsg: ChatMessage = {
      id: `msg_u_${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp: now,
    };

    const reply = generateAssistantReply(trimmed, lang, issues, currentUser);
    const botMsg: ChatMessage = {
      id: `msg_b_${Date.now() + 1}`,
      sender: 'bot',
      text: reply.text,
      timestamp: now,
      action: reply.action,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleActionClick = (action: ChatAction) => {
    if (action.type === 'switch_lang' && action.targetLang) {
      setLang(action.targetLang);
      return;
    }
    if (action.type === 'open_issue' && action.issueId) {
      const target = issues.find((i) => i.id === action.issueId);
      if (target) {
        onSelectIssue(target);
        setIsOpen(false);
      }
      return;
    }
    if (action.type === 'open_report') {
      onTriggerReport();
      setIsOpen(false);
      return;
    }
    if (action.type === 'open_signin') {
      onTriggerSignIn();
      setIsOpen(false);
      return;
    }
    if (action.type === 'scroll_map') {
      onTriggerLiveMap();
      setIsOpen(false);
    }
  };

  const handleClearChat = () => {
    setMessages([]);
    try {
      localStorage.removeItem(CHAT_STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="fixed right-4 bottom-4 z-40 sm:right-6 sm:bottom-6">
      {isOpen ? (
        <section
          aria-label={t.chatbot.title}
          className="flex h-[510px] max-h-[82vh] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:w-[390px]"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 border-b border-slate-800 bg-[#1E293B] px-4 py-3 text-white">
            <div className="min-w-0">
              <h2 className="font-display text-sm font-bold leading-tight truncate">
                {t.chatbot.title}
              </h2>
              <p className="text-[11px] text-slate-300 truncate">{t.chatbot.subtitle}</p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={toggleLang}
                title={lang === 'en' ? 'Switch to Kannada' : 'Switch to English'}
                className="inline-flex items-center gap-1 rounded-md border border-slate-600 px-2 py-1 text-[11px] font-semibold text-slate-200 transition-colors hover:bg-slate-700 hover:text-white whitespace-nowrap"
              >
                <Globe className="h-3 w-3" />
                {t.switchLangLabel}
              </button>
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearChat}
                  aria-label={t.chatbot.clear}
                  title={t.chatbot.clear}
                  className="rounded-md p-1.5 text-slate-300 transition-colors hover:bg-slate-700 hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chatbot"
                className="rounded-md p-1.5 text-slate-300 transition-colors hover:bg-slate-700 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-[#F8FAFC] p-4">
            {/* Initial Greeting */}
            <div className="max-w-[90%] rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs leading-relaxed text-slate-800">
              {t.chatbot.greeting}
            </div>

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                    msg.sender === 'user'
                      ? 'bg-[#1E293B] text-white'
                      : 'border border-slate-200 bg-white text-slate-800'
                  }`}
                >
                  {msg.text}
                </div>
                {msg.action && (
                  <button
                    type="button"
                    onClick={() => handleActionClick(msg.action!)}
                    className="mt-1.5 inline-flex items-center gap-1 rounded-lg border border-emerald-600/30 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100"
                  >
                    {msg.action.label}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                )}
                <span className="mt-1 font-mono text-[10px] text-slate-400 tabular-nums">
                  {msg.timestamp}
                </span>
              </div>
            ))}
            <div ref={endRef} />
          </div>

          {/* Quick Prompt Buttons */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-slate-200 bg-white px-3 py-2">
            {t.chatbot.quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendMessage(prompt)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 whitespace-nowrap shrink-0"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input Form */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-slate-200 bg-white px-3 py-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.chatbot.placeholder}
              aria-label={t.chatbot.placeholder}
              className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-slate-800 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              aria-label={t.chatbot.send}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1E293B] text-white transition-colors hover:bg-slate-800 disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </section>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label={`Open ${t.chatbot.title}`}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-[#1E293B] px-4 py-3 text-sm font-semibold text-white shadow-lg transition-transform duration-150 hover:bg-slate-800 active:scale-95"
        >
          <MessageCircle className="h-4 w-4 text-emerald-400" />
          <span className="whitespace-nowrap">{t.chatbot.launcherLabel}</span>
        </button>
      )}
    </div>
  );
}
