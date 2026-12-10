import {
  IssueCategory,
  IssueCondition,
  IssueSeverity,
  IssueStatus,
  PriorityLevel,
  UserRole,
} from '../types';

export type Language = 'en' | 'kn';

export interface Translations {
  brand: string;
  switchLangLabel: string;
  nav: {
    howItWorks: string;
    liveMap: string;
    publicFeed: string;
    authorityPortal: string;
    signIn: string;
    logout: string;
  };
  landing: {
    heroTitle: string;
    heroTagline: string;
    heroOneLiner: string;
    ctaReport: string;
    ctaLiveMap: string;
    openLedgerNote: string;
    wardOfficerReg: string;
    adminAccess: string;
    heroCaption: string;
    totalReported: string;
    inProgress: string;
    awaitingVerification: string;
    verifiedFixed: string;
    howTitle: string;
    howSubtitle: string;
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
    mapTitle: string;
    mapSubtitle: string;
    showingReports: (count: number) => string;
    feedTitle: string;
    feedSubtitle: string;
    searchPlaceholder: string;
    allCategories: string;
    allStatuses: string;
    emptyTitle: string;
    emptyFilteredTitle: string;
    emptyDesc: string;
    emptyFilteredDesc: string;
    reportFirstBtn: string;
    resetFiltersBtn: string;
    footerTagline: string;
    citizenPortal: string;
    civicAuthority: string;
    systemAdmin: string;
  };
  auth: {
    verifyTitle: string;
    signupTitle: string;
    signinTitle: string;
    subtitle: string;
    signInTab: string;
    signUpTab: string;
    backToDetails: string;
    otpSentDesc: string;
    otpCheckBanner: string;
    enterOtpLabel: string;
    resendAvailableIn: string;
    didNotReceive: string;
    resendOtp: string;
    verifyAndRegister: string;
    verifyAndSignIn: string;
    selectRole: string;
    fullName: string;
    mobileNumber: string;
    emailAddress: string;
    password: string;
    wardLocality: string;
    assignedDept: string;
    sendVerificationOtp: string;
    passwordLogin: string;
    signInWithOtp: string;
    emailOrMobile: string;
    sendLoginOtp: string;
    newToPlatform: string;
    createAccount: string;
    otpToastPrefix: string;
    otpToastBody: string;
    copy: string;
    copied: string;
  };
  roles: Record<UserRole, { label: string; subtitle: string }>;
  status: Record<IssueStatus, string>;
  severity: Record<IssueSeverity, string>;
  condition: Record<IssueCondition, { label: string; shortLabel: string }>;
  priority: Record<PriorityLevel, string>;
  categories: Record<IssueCategory, { label: string; shortLabel: string; description: string }>;
  citizen: {
    tabFeed: string;
    tabReport: string;
    tabMyReports: string;
    tabMap: string;
    workspaceLabel: string;
    welcome: string;
    bengaluruReports: string;
    myReportsCount: string;
    needsVerification: string;
    verifiedFixed: string;
    reportNewBtn: string;
    sortUpvotes: string;
    sortNewest: string;
    sortPriority: string;
    myReportsTitle: string;
    myReportsSubtitle: string;
    reportAnotherBtn: string;
    noMyReportsTitle: string;
    noMyReportsDesc: string;
    mapSubtitle: string;
    dismiss: string;
    submittedBanner: (id: string) => string;
  };
  reportForm: {
    heading: string;
    subheading: string;
    step1: string;
    autoRoutedDept: string;
    step2: string;
    issueTitle: string;
    issueTitlePlaceholder: string;
    description: string;
    descriptionPlaceholder: string;
    urgency: string;
    conditionLabel: string;
    priorityHint: string;
    step3: string;
    streetPhoto: string;
    remove: string;
    uploadOrCapture: string;
    compressingPhoto: string;
    photoHint: string;
    voiceNoteLabel: string;
    delete: string;
    recordingNow: string;
    stop: string;
    recordVoiceBtn: string;
    voiceSavedHint: (sec: number) => string;
    step4: string;
    locationHint: string;
    detectGpsBtn: string;
    detectingGps: string;
    wardLabel: string;
    landmarkLabel: string;
    landmarkPlaceholder: string;
    mapTip: string;
    selectedPin: string;
    duplicateAlert: string;
    submitBtn: string;
    submittingBtn: string;
  };
  authority: {
    tabQueue: string;
    tabResolved: string;
    tabMap: string;
    consoleLabel: string;
    officerPrefix: string;
    myDepartment: string;
    allBengaluru: string;
    newReported: string;
    inProgress: string;
    reopened: string;
    pendingVerification: string;
    verifiedFixed: string;
    sortedNote: string;
    emptyAssignedTitle: string;
    emptyFilteredTitle: string;
    markInProgress: string;
    uploadProof: string;
    inspectAudit: string;
    modalProgressTitle: string;
    modalResolveTitle: string;
    targetDateLabel: string;
    afterPhotoLabel: string;
    uploadAfterPhoto: string;
    remarksLabel: string;
    cancel: string;
    confirmInProgress: string;
    submitForVerification: string;
  };
  admin: {
    tabOverview: string;
    tabIssues: string;
    tabUsers: string;
    tabMap: string;
    consoleLabel: string;
    exportAudit: string;
    resetData: string;
    totalReports: string;
    activeOpen: string;
    pendingVerify: string;
    verifiedFixed: string;
    registeredUsers: string;
    totalUpvotes: string;
    deptMatrixTitle: string;
    deptMatrixSub: string;
    wardDistTitle: string;
    wardEmpty: string;
    allRoles: string;
    suspend: string;
    activate: string;
  };
  issueCard: {
    beforeAfter: string;
    voiceAttached: string;
    upvote: string;
    upvotes: string;
    verifyFix: string;
    inspectDetails: string;
  };
  issueDetail: {
    deptCategory: string;
    wardLandmark: string;
    gpsCoords: string;
    reportedBy: string;
    citizenDesc: string;
    voiceHeading: string;
    beforeAfterHeading: string;
    beforeOnlyHeading: string;
    beforeLabel: string;
    afterLabel: string;
    officialUpdate: string;
    verifyHeading: string;
    verifyPrompt: string;
    confirmFixedBtn: string;
    reopenBtn: string;
    upvotedByYou: string;
    upvotePriority: string;
    auditTrail: string;
  };
  chatbot: {
    launcherLabel: string;
    title: string;
    subtitle: string;
    placeholder: string;
    send: string;
    clear: string;
    greeting: string;
    quickPrompts: string[];
    actionReport: string;
    actionSignIn: string;
    actionOpenIssue: string;
    actionLiveMap: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    brand: 'Janaspandana',
    switchLangLabel: 'ಕನ್ನಡ',
    nav: {
      howItWorks: 'How It Works',
      liveMap: 'Live Map',
      publicFeed: 'Public Feed',
      authorityPortal: 'Authority Portal',
      signIn: 'Sign In',
      logout: 'Logout',
    },
    landing: {
      heroTitle: 'Janaspandana',
      heroTagline: 'My Area. My Problem. Our Accountability.',
      heroOneLiner:
        'Report neighbourhood issues in Bengaluru with your community — prioritized automatically by neighbour support, severity, and on-ground condition.',
      ctaReport: 'Report an Issue',
      ctaLiveMap: 'View Live Bengaluru Map',
      openLedgerNote: 'Open public ledger for Bengaluru wards',
      wardOfficerReg: 'Ward Officer Registration',
      adminAccess: 'Admin Access',
      heroCaption: 'Community-backed civic accountability for Bengaluru',
      totalReported: 'Total Reported',
      inProgress: 'In Progress',
      awaitingVerification: 'Awaiting Verification',
      verifiedFixed: 'Verified Fixed',
      howTitle: 'How Community Prioritization Works',
      howSubtitle:
        'Neighbours back reported issues together so urgent street problems rise straight to the top.',
      step1Title: 'Report & Pin Evidence',
      step1Desc:
        'Log your street issue with a photo, optional voice note, severity, condition, and exact Bengaluru map pin.',
      step2Title: 'Neighbours Support & Prioritize',
      step2Desc:
        'Nearby residents support the complaint. Higher neighbour support, severity, and worsening condition automatically raise its priority rank.',
      step3Title: 'Citizen Proof-of-Work Verification',
      step3Desc:
        'Authorities upload after-repair photos before closing any ticket. Citizens verify the fix or reopen it immediately.',
      mapTitle: 'Live Bengaluru Issue Map',
      mapSubtitle:
        'Every geolocated report across Bengaluru wards appears here in real time. Click any pin to inspect photo evidence and resolution status.',
      showingReports: (count) => `Showing ${count} ${count === 1 ? 'report' : 'reports'}`,
      feedTitle: 'Public Transparency Feed',
      feedSubtitle: 'Open record of citizen reports, authority progress, and verified fixes.',
      searchPlaceholder: 'Search ward or issue...',
      allCategories: 'All Categories',
      allStatuses: 'All Statuses',
      emptyTitle: 'No civic issues reported in Bengaluru yet.',
      emptyFilteredTitle: 'No civic issues match your current filters.',
      emptyDesc:
        'Be the first to report an issue in your ward with photo, voice note, and GPS proof.',
      emptyFilteredDesc:
        'Clear your search query or select a different category to view reported issues.',
      reportFirstBtn: 'Report the First Issue',
      resetFiltersBtn: 'Reset Filters',
      footerTagline:
        'Community-powered civic reporting & proof-of-work accountability for Bengaluru, Karnataka.',
      citizenPortal: 'Citizen Portal',
      civicAuthority: 'Civic Authority',
      systemAdmin: 'System Admin',
    },
    auth: {
      verifyTitle: 'Verify 6-Digit OTP',
      signupTitle: 'Create your Janaspandana account',
      signinTitle: 'Sign in to Janaspandana',
      subtitle: 'Bengaluru Citizen & Municipal Accountability Portal',
      signInTab: 'Sign In',
      signUpTab: 'Sign Up',
      backToDetails: 'Back to details',
      otpSentDesc: 'We sent a 6-digit verification code to',
      otpCheckBanner: 'Check the simulated SMS/Email toast notification at the top of the screen.',
      enterOtpLabel: 'Enter 6-Digit OTP',
      resendAvailableIn: 'Resend available in',
      didNotReceive: 'Did not receive the code?',
      resendOtp: 'Resend OTP',
      verifyAndRegister: 'Verify OTP & Complete Registration',
      verifyAndSignIn: 'Verify OTP & Sign In',
      selectRole: 'Select Account Role',
      fullName: 'Full Name',
      mobileNumber: 'Mobile Number (+91)',
      emailAddress: 'Email Address',
      password: 'Password',
      wardLocality: 'Bengaluru Ward / Locality',
      assignedDept: 'Assigned Civic Department (Required for Civic Authority)',
      sendVerificationOtp: 'Send Verification OTP',
      passwordLogin: 'Password Login',
      signInWithOtp: 'Sign in with OTP',
      emailOrMobile: 'Email Address or Mobile Number',
      sendLoginOtp: 'Send Login OTP',
      newToPlatform: 'New to Janaspandana?',
      createAccount: 'Create an account',
      otpToastPrefix: 'Simulated SMS & Email Verification',
      otpToastBody: 'Janaspandana Verification: Your OTP is',
      copy: 'Copy',
      copied: 'Copied',
    },
    roles: {
      citizen: { label: 'Citizen', subtitle: 'Report issues & verify repairs' },
      authority: { label: 'Civic Authority', subtitle: 'Ward & department officer' },
      admin: { label: 'System Admin', subtitle: 'Platform oversight & audit' },
    },
    status: {
      reported: 'Reported',
      in_progress: 'In Progress',
      pending_verification: 'Pending Verification',
      verified_fixed: 'Verified Fixed',
      reopened: 'Reopened',
    },
    severity: {
      standard: 'Standard',
      high: 'High Priority',
      emergency: 'Emergency',
    },
    condition: {
      minor: { label: 'Localized / Early Stage', shortLabel: 'Early Stage' },
      worsening: { label: 'Worsening / Spreading', shortLabel: 'Worsening' },
      severe_hazard: { label: 'Severe / Safety Hazard', shortLabel: 'Severe Hazard' },
    },
    priority: {
      critical: 'Critical Priority',
      high: 'High Priority',
      medium: 'Medium Priority',
      normal: 'Standard Priority',
    },
    categories: {
      roads_potholes: {
        label: 'Roads & Potholes',
        shortLabel: 'Roads & Potholes',
        description: 'Potholes, broken footpaths, cave-ins, and damaged road surfaces',
      },
      garbage_waste: {
        label: 'Garbage & Solid Waste',
        shortLabel: 'Garbage & Waste',
        description: 'Black spots, overflowing bins, missed collection, and debris dumping',
      },
      streetlights_electrical: {
        label: 'Streetlights & Electrical',
        shortLabel: 'Streetlights',
        description: 'Non-working streetlights, exposed wires, leaning poles, and dark stretches',
      },
      water_drainage: {
        label: 'Water & Drainage',
        shortLabel: 'Water & Drainage',
        description: 'Burst pipelines, sewage overflow, waterlogging, and blocked stormwater drains',
      },
    },
    citizen: {
      tabFeed: 'Community Feed',
      tabReport: 'Report New Issue',
      tabMyReports: 'My Reports',
      tabMap: 'Bengaluru Issue Map',
      workspaceLabel: 'Citizen Workspace',
      welcome: 'Welcome',
      bengaluruReports: 'Bengaluru Reports',
      myReportsCount: 'My Reports',
      needsVerification: 'Needs Verification',
      verifiedFixed: 'Verified Fixed',
      reportNewBtn: 'Report New Issue',
      sortUpvotes: 'Sort: Most Upvoted',
      sortNewest: 'Sort: Most Recent',
      sortPriority: 'Sort: Highest Priority',
      myReportsTitle: 'My Reported Issues',
      myReportsSubtitle: 'Track status updates, inspect authority repair photos, and verify fixes.',
      reportAnotherBtn: 'Report Another Issue',
      noMyReportsTitle: 'You have not submitted any reports yet.',
      noMyReportsDesc:
        'Spotted a pothole, garbage pile, broken streetlight, or leaking water pipe in your ward? Log it now for transparent tracking.',
      mapSubtitle:
        'Click any map pin to view photo evidence, listen to voice notes, upvote, or verify repairs.',
      dismiss: 'Dismiss',
      submittedBanner: (id) =>
        `Report ${id} has been logged on Janaspandana and routed to the concerned Bengaluru department.`,
    },
    reportForm: {
      heading: 'Report a Civic Issue in Bengaluru',
      subheading:
        'Attach street-level photo evidence, an optional voice note, and pin the exact coordinates. Your report routes automatically to the responsible Bengaluru department.',
      step1: '1. Select Issue Category',
      autoRoutedDept: 'Auto-routed Department',
      step2: '2. Issue Details',
      issueTitle: 'Issue Title',
      issueTitlePlaceholder: 'e.g. Deep waterlogged pothole near 100ft Road junction',
      description: 'Description & Impact',
      descriptionPlaceholder:
        'Describe how long this issue has existed, safety hazards for pedestrians or motorists, and any nearby reference points.',
      urgency: 'Severity Level',
      conditionLabel: 'Current Condition of the Problem',
      priorityHint:
        'Complaint priority increases automatically with neighbour support, higher severity, and severe on-ground condition.',
      step3: '3. Photo & Voice Evidence',
      streetPhoto: 'Street Photo Evidence',
      remove: 'Remove',
      uploadOrCapture: 'Upload or Capture Photo',
      compressingPhoto: 'Compressing photo...',
      photoHint: 'JPG, PNG, or WebP · Saved securely offline',
      voiceNoteLabel: 'Voice Note (Optional · Kannada / English / Hindi)',
      delete: 'Delete',
      recordingNow: 'Recording voice note...',
      stop: 'Stop',
      recordVoiceBtn: 'Record Voice Note (Up to 60s)',
      voiceSavedHint: (sec) => `Saved voice recording (${sec}s) · Persists across page refreshes`,
      step4: '4. Bengaluru Ward & Exact GPS Pin',
      locationHint: 'Select your ward, auto-detect GPS, or click/drag the pin directly on the map.',
      detectGpsBtn: 'Auto-Detect My GPS Location',
      detectingGps: 'Detecting GPS...',
      wardLabel: 'Bengaluru Ward / Locality',
      landmarkLabel: 'Street Name / Nearest Landmark',
      landmarkPlaceholder: 'e.g. Opposite Metro Pillar 42, 12th Main',
      mapTip: 'Tip: Click anywhere on the map or drag the dark pin to fine-tune location.',
      selectedPin: 'Selected Pin',
      duplicateAlert:
        'Similar open issue reported within 250m — prevent duplicates by upvoting instead',
      submitBtn: 'Submit Civic Issue Report',
      submittingBtn: 'Submitting Report...',
    },
    authority: {
      tabQueue: 'Action Queue',
      tabResolved: 'Proof & Verified',
      tabMap: 'Bengaluru Map',
      consoleLabel: 'Civic Authority Console',
      officerPrefix: 'Officer',
      myDepartment: 'My Department',
      allBengaluru: 'All Bengaluru',
      newReported: 'New Reported',
      inProgress: 'In Progress',
      reopened: 'Reopened',
      pendingVerification: 'Pending Verification',
      verifiedFixed: 'Verified Fixed',
      sortedNote: 'Sorted by reopened alerts & highest community upvotes',
      emptyAssignedTitle: 'No civic complaints assigned yet.',
      emptyFilteredTitle: 'No complaints match your selected view.',
      markInProgress: 'Mark In Progress',
      uploadProof: 'Upload After-Repair Proof',
      inspectAudit: 'Inspect Full Audit',
      modalProgressTitle: 'Acknowledge & Mark In Progress',
      modalResolveTitle: 'Submit Resolution & Proof-of-Work Photo',
      targetDateLabel: 'Estimated Completion Date (Optional)',
      afterPhotoLabel: 'After-Repair Street Photo (Mandatory)',
      uploadAfterPhoto: 'Upload After-Repair Photo',
      remarksLabel: 'Official Work Remarks',
      cancel: 'Cancel',
      confirmInProgress: 'Confirm In Progress',
      submitForVerification: 'Submit for Citizen Verification',
    },
    admin: {
      tabOverview: 'Overview',
      tabIssues: 'All Issues',
      tabUsers: 'Users',
      tabMap: 'Bengaluru Map',
      consoleLabel: 'System Administrator Console · Bengaluru Citywide Governance',
      exportAudit: 'Export Audit JSON',
      resetData: 'Reset Local Data',
      totalReports: 'Total Reports',
      activeOpen: 'Active / Open',
      pendingVerify: 'Pending Verify',
      verifiedFixed: 'Verified Fixed',
      registeredUsers: 'Registered Users',
      totalUpvotes: 'Total Upvotes',
      deptMatrixTitle: 'Department Accountability Matrix',
      deptMatrixSub:
        'Live metrics across BBMP, BESCOM, and BWSSB based strictly on citizen-verified closures.',
      wardDistTitle: 'Ward-Level Issue Distribution',
      wardEmpty:
        'No ward activity recorded yet. Reports will aggregate by Bengaluru ward here once citizens submit issues.',
      allRoles: 'All Roles',
      suspend: 'Suspend',
      activate: 'Activate',
    },
    issueCard: {
      beforeAfter: 'Before & After Photos',
      voiceAttached: 'Voice note attached',
      upvote: 'Support',
      upvotes: 'Supporters',
      verifyFix: 'Verify Fix',
      inspectDetails: 'Inspect Details',
    },
    issueDetail: {
      deptCategory: 'Department & Category',
      wardLandmark: 'Bengaluru Ward & Landmark',
      gpsCoords: 'GPS Coordinates',
      reportedBy: 'Reported By',
      citizenDesc: 'Citizen Description',
      voiceHeading: 'Recorded Citizen Voice Note',
      beforeAfterHeading: 'Before & After Proof-of-Work Evidence',
      beforeOnlyHeading: 'Before-Repair Citizen Evidence',
      beforeLabel: 'Reported Issue Photo (Before)',
      afterLabel: 'Authority Repair Proof (After)',
      officialUpdate: 'Official Update',
      verifyHeading: 'Citizen Proof-of-Work Verification',
      verifyPrompt:
        'Compare the before and after photos above. Has this issue genuinely been resolved on the street?',
      confirmFixedBtn: 'Confirm Fixed',
      reopenBtn: 'Not Fixed — Reopen Issue',
      upvotedByYou: 'Supported by You',
      upvotePriority: 'Support Neighbour',
      auditTrail: 'Accountability Audit Trail',
    },
    chatbot: {
      launcherLabel: 'Sahaya',
      title: 'Janaspandana Sahaya',
      subtitle: 'Bengaluru Civic Assistant · EN / ಕನ್ನಡ',
      placeholder: 'Ask in English or ಕನ್ನಡ (e.g. BLR-2026-0001, pothole, stats)...',
      send: 'Send',
      clear: 'Clear',
      greeting:
        'Namaskara! I am Janaspandana Sahaya. Ask me how to report Bengaluru civic issues, check live city statistics, look up a ticket ID (like BLR-2026-0001), or get BBMP, BESCOM, and BWSSB guidance.',
      quickPrompts: [
        'How to report an issue?',
        'Live Bengaluru stats',
        'BBMP / BESCOM / BWSSB help',
        'How citizen verification works',
      ],
      actionReport: 'Report an Issue',
      actionSignIn: 'Sign In / Register',
      actionOpenIssue: 'Inspect Ticket',
      actionLiveMap: 'View Live Map',
    },
  },
  kn: {
    brand: 'ಜನಸ್ಪಂದನ',
    switchLangLabel: 'English',
    nav: {
      howItWorks: 'ಕಾರ್ಯವಿಧಾನ',
      liveMap: 'ಲೈವ್ ನಕ್ಷೆ',
      publicFeed: 'ಸಾರ್ವಜನಿಕ ಫೀಡ್',
      authorityPortal: 'ಅಧಿಕಾರಿ ಪೋರ್ಟಲ್',
      signIn: 'ಸೈನ್ ಇನ್',
      logout: 'ಲಾಗ್ ಔಟ್',
    },
    landing: {
      heroTitle: 'ಜನಸ್ಪಂದನ',
      heroTagline: 'ನನ್ನ ಪ್ರದೇಶ. ನನ್ನ ಸಮಸ್ಯೆ. ನಮ್ಮ ಹೊಣೆಗಾರಿಕೆ.',
      heroOneLiner:
        'ಬೆಂಗಳೂರಿನ ಸ್ಥಳೀಯ ಸಮಸ್ಯೆಗಳನ್ನು ನೆರೆಹೊರೆಯವರ ಬೆಂಬಲದೊಂದಿಗೆ ದಾಖಲಿಸಿ — ಬೆಂಬಲ, ತೀವ್ರತೆ ಮತ್ತು ಸಮಸ್ಯೆಯ ಸ್ಥಿತಿಗೆ ಅನುಗುಣವಾಗಿ ದೂರುಗಳಿಗೆ ಆದ್ಯತೆ ನೀಡಲಾಗುತ್ತದೆ.',
      ctaReport: 'ಸಮಸ್ಯೆ ದಾಖಲಿಸಿ',
      ctaLiveMap: 'ಬೆಂಗಳೂರು ಲೈವ್ ನಕ್ಷೆ ನೋಡಿ',
      openLedgerNote: 'ಬೆಂಗಳೂರು ವಾರ್ಡ್‌ಗಳ ಮುಕ್ತ ಸಾರ್ವಜನಿಕ ದಾಖಲೆ',
      wardOfficerReg: 'ವಾರ್ಡ್ ಅಧಿಕಾರಿ ನೋಂದಣಿ',
      adminAccess: 'ನಿರ್ವಾಹಕ ಪ್ರವೇಶ',
      heroCaption: 'ಬೆಂಗಳೂರಿಗಾಗಿ ಸಮುದಾಯ ಆಧಾರಿತ ನಾಗರಿಕ ಹೊಣೆಗಾರಿಕೆ',
      totalReported: 'ಒಟ್ಟು ದೂರುಗಳು',
      inProgress: 'ಪ್ರಗತಿಯಲ್ಲಿದೆ',
      awaitingVerification: 'ಪರಿಶೀಲನೆಗೆ ಬಾಕಿ',
      verifiedFixed: 'ಪರಿಶೀಲಿಸಿ ಪರಿಹರಿಸಲಾಗಿದೆ',
      howTitle: 'ಸಮುದಾಯ ಆದ್ಯತೆ ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ',
      howSubtitle:
        'ನೆರೆಹೊರೆಯವರು ಒಟ್ಟಾಗಿ ದೂರನ್ನು ಬೆಂಬಲಿಸಿದಾಗ ತುರ್ತು ಸಮಸ್ಯೆಗಳಿಗೆ ತಕ್ಷಣ ಆದ್ಯತೆ ದೊರೆಯುತ್ತದೆ.',
      step1Title: 'ದೂರು ಮತ್ತು ಪುರಾವೆ ದಾಖಲಿಸಿ',
      step1Desc:
        'ಸ್ಥಳದ ಫೋಟೋ, ಧ್ವನಿ ಸಂದೇಶ, ತೀವ್ರತೆ, ಸಮಸ್ಯೆಯ ಸ್ಥಿತಿ ಮತ್ತು ನಿಖರ ಬೆಂಗಳೂರು ನಕ್ಷೆ ಪಿನ್‌ನೊಂದಿಗೆ ದೂರು ಸಲ್ಲಿಸಿ.',
      step2Title: 'ನೆರೆಹೊರೆಯವರ ಬೆಂಬಲ ಮತ್ತು ಆದ್ಯತೆ',
      step2Desc:
        'ನೆರೆಹೊರೆಯ ನಾಗರಿಕರು ದೂರಿಗೆ ಬೆಂಬಲ ನೀಡಬಹುದು. ಬೆಂಬಲ, ತೀವ್ರತೆ ಮತ್ತು ಸಮಸ್ಯೆಯ ಸ್ಥಿತಿಗೆ ತಕ್ಕಂತೆ ಆದ್ಯತೆ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಹೆಚ್ಚುತ್ತದೆ.',
      step3Title: 'ನಾಗರಿಕ ಪರಿಶೀಲನೆ ಪುರಾವೆ',
      step3Desc:
        'ಅಧಿಕಾರಿಗಳು ದುರಸ್ತಿ ನಂತರದ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಬೇಕು. ನಾಗರಿಕರು ಪರಿಶೀಲಿಸಿ ದೃಢೀಕರಿಸಬಹುದು ಅಥವಾ ಮರು-ತೆರೆಯಬಹುದು.',
      mapTitle: 'ಬೆಂಗಳೂರು ಲೈವ್ ಸಮಸ್ಯೆಗಳ ನಕ್ಷೆ',
      mapSubtitle:
        'ಬೆಂಗಳೂರಿನ ವಾರ್ಡ್‌ಗಳಲ್ಲಿ ದಾಖಲಾದ ಪ್ರತಿಯೊಂದು ದೂರು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ. ಫೋಟೋ ಮತ್ತು ಸ್ಥಿತಿಗತಿ ನೋಡಲು ಯಾವುದೇ ಪಿನ್ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ.',
      showingReports: (count) => `ಒಟ್ಟು ${count} ದೂರುಗಳು ತೋರಿಸಲಾಗುತ್ತಿದೆ`,
      feedTitle: 'ಸಾರ್ವಜನಿಕ ಪಾರದರ್ಶಕತೆ ಫೀಡ್',
      feedSubtitle: 'ನಾಗರಿಕರ ದೂರುಗಳು, ಅಧಿಕಾರಿಗಳ ಪ್ರಗತಿ ಮತ್ತು ಪರಿಶೀಲಿತ ಪರಿಹಾರಗಳ ಮುಕ್ತ ದಾಖಲೆ.',
      searchPlaceholder: 'ವಾರ್ಡ್ ಅಥವಾ ಸಮಸ್ಯೆ ಹುಡುಕಿ...',
      allCategories: 'ಎಲ್ಲಾ ವಿಭಾಗಗಳು',
      allStatuses: 'ಎಲ್ಲಾ ಸ್ಥಿತಿಗಳು',
      emptyTitle: 'ಬೆಂಗಳೂರಿನಲ್ಲಿ ಇನ್ನೂ ಯಾವುದೇ ನಾಗರಿಕ ಸಮಸ್ಯೆ ದಾಖಲಾಗಿಲ್ಲ.',
      emptyFilteredTitle: 'ನಿಮ್ಮ ಫಿಲ್ಟರ್‌ಗೆ ಹೊಂದುವ ಯಾವುದೇ ದೂರುಗಳಿಲ್ಲ.',
      emptyDesc:
        'ನಿಮ್ಮ ವಾರ್ಡ್‌ನ ಸಮಸ್ಯೆಯನ್ನು ಫೋಟೋ, ಧ್ವನಿ ಸಂದೇಶ ಮತ್ತು GPS ಪುರಾವೆಯೊಂದಿಗೆ ಮೊದಲ ಬಾರಿಗೆ ದಾಖಲಿಸಿ.',
      emptyFilteredDesc: 'ಇತರ ದೂರುಗಳನ್ನು ನೋಡಲು ಹುಡುಕಾಟ ಅಥವಾ ಫಿಲ್ಟರ್ ತೆರವುಗೊಳಿಸಿ.',
      reportFirstBtn: 'ಮೊದಲ ಸಮಸ್ಯೆ ದಾಖಲಿಸಿ',
      resetFiltersBtn: 'ಫಿಲ್ಟರ್ ಮರುಹೊಂದಿಸಿ',
      footerTagline: 'ಬೆಂಗಳೂರು, ಕರ್ನಾಟಕಕ್ಕಾಗಿ ಸಮುದಾಯ ಆಧಾರಿತ ನಾಗರಿಕ ದೂರು ಮತ್ತು ಹೊಣೆಗಾರಿಕೆ ವೇದಿಕೆ.',
      citizenPortal: 'ನಾಗರಿಕ ಪೋರ್ಟಲ್',
      civicAuthority: 'ನಾಗರಿಕ ಅಧಿಕಾರಿ',
      systemAdmin: 'ಸಿಸ್ಟಮ್ ಅಡ್ಮಿನ್',
    },
    auth: {
      verifyTitle: '6-ಅಂಕಿಯ OTP ಪರಿಶೀಲಿಸಿ',
      signupTitle: 'ಜನಸ್ಪಂದನ ಖಾತೆ ರಚಿಸಿ',
      signinTitle: 'ಜನಸ್ಪಂದನಕ್ಕೆ ಸೈನ್ ಇನ್ ಮಾಡಿ',
      subtitle: 'ಬೆಂಗಳೂರು ನಾಗರಿಕ ಮತ್ತು ಪಾಲಿಕೆ ಹೊಣೆಗಾರಿಕೆ ಪೋರ್ಟಲ್',
      signInTab: 'ಸೈನ್ ಇನ್',
      signUpTab: 'ನೋಂದಣಿ (Sign Up)',
      backToDetails: 'ವಿವರಗಳಿಗೆ ಹಿಂತಿರುಗಿ',
      otpSentDesc: '6-ಅಂಕಿಯ ಪರಿಶೀಲನಾ ಕೋಡ್ ಕಳುಹಿಸಲಾಗಿದೆ:',
      otpCheckBanner: 'ಪರದೆಯ ಮೇಲ್ಭಾಗದಲ್ಲಿ ಕಾಣಿಸುವ SMS/ಇಮೇಲ್ ಅಧಿಸೂಚನೆಯಲ್ಲಿ ಕೋಡ್ ಪರಿಶೀಲಿಸಿ.',
      enterOtpLabel: '6-ಅಂಕಿಯ OTP ನಮೂದಿಸಿ',
      resendAvailableIn: 'ಮರುಕಳುಹಿಸಲು ಬಾಕಿ ಸಮಯ',
      didNotReceive: 'ಕೋಡ್ ಬಂದಿಲ್ಲವೇ?',
      resendOtp: 'OTP ಮರುಕಳುಹಿಸಿ',
      verifyAndRegister: 'OTP ಪರಿಶೀಲಿಸಿ ಮತ್ತು ನೋಂದಣಿ ಪೂರ್ಣಗೊಳಿಸಿ',
      verifyAndSignIn: 'OTP ಪರಿಶೀಲಿಸಿ ಸೈನ್ ಇನ್ ಮಾಡಿ',
      selectRole: 'ಖಾತೆ ಪಾತ್ರ ಆಯ್ಕೆಮಾಡಿ',
      fullName: 'ಪೂರ್ಣ ಹೆಸರು',
      mobileNumber: 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ (+91)',
      emailAddress: 'ಇಮೇಲ್ ವಿಳಾಸ',
      password: 'ಪಾಸ್‌ವರ್ಡ್',
      wardLocality: 'ಬೆಂಗಳೂರು ವಾರ್ಡ್ / ಪ್ರದೇಶ',
      assignedDept: 'ನಾಗರಿಕ ಇಲಾಖೆ ಆಯ್ಕೆಮಾಡಿ (ಅಧಿಕಾರಿಗಳಿಗೆ ಕಡ್ಡಾಯ)',
      sendVerificationOtp: 'ಪರಿಶೀಲನಾ OTP ಕಳುಹಿಸಿ',
      passwordLogin: 'ಪಾಸ್‌ವರ್ಡ್ ಲಾಗಿನ್',
      signInWithOtp: 'OTP ಮೂಲಕ ಸೈನ್ ಇನ್',
      emailOrMobile: 'ಇಮೇಲ್ ವಿಳಾಸ ಅಥವಾ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ',
      sendLoginOtp: 'ಲಾಗಿನ್ OTP ಕಳುಹಿಸಿ',
      newToPlatform: 'ಜನಸ್ಪಂದನಕ್ಕೆ ಹೊಸಬರೇ?',
      createAccount: 'ಹೊಸ ಖಾತೆ ರಚಿಸಿ',
      otpToastPrefix: 'ಸಿಮ್ಯುಲೇಟೆಡ್ SMS ಮತ್ತು ಇಮೇಲ್ ಪರಿಶೀಲನೆ',
      otpToastBody: 'ಜನಸ್ಪಂದನ ಪರಿಶೀಲನೆ: ನಿಮ್ಮ OTP ಸಂಖ್ಯೆ',
      copy: 'ನಕಲಿಸಿ',
      copied: 'ನಕಲಿಸಲಾಗಿದೆ',
    },
    roles: {
      citizen: { label: 'ನಾಗರಿಕರು', subtitle: 'ದೂರು ದಾಖಲಿಸಿ ಮತ್ತು ಪರಿಶೀಲಿಸಿ' },
      authority: { label: 'ನಾಗರಿಕ ಅಧಿಕಾರಿ', subtitle: 'ವಾರ್ಡ್ ಮತ್ತು ಇಲಾಖಾ ಅಧಿಕಾರಿ' },
      admin: { label: 'ಸಿಸ್ಟಮ್ ಅಡ್ಮಿನ್', subtitle: 'ವೇದಿಕೆ ಮೇಲ್ವಿಚಾರಣೆ ಮತ್ತು ಆಡಿಟ್' },
    },
    status: {
      reported: 'ದಾಖಲಾಗಿದೆ',
      in_progress: 'ಪ್ರಗತಿಯಲ್ಲಿದೆ',
      pending_verification: 'ಪರಿಶೀಲನೆಗೆ ಬಾಕಿ',
      verified_fixed: 'ಪರಿಶೀಲಿಸಿ ಪರಿಹರಿಸಲಾಗಿದೆ',
      reopened: 'ಮರು-ತೆರೆಯಲಾಗಿದೆ',
    },
    severity: {
      standard: 'ಸಾಮಾನ್ಯ',
      high: 'ಹೆಚ್ಚಿನ ಆದ್ಯತೆ',
      emergency: 'ತುರ್ತು',
    },
    condition: {
      minor: { label: 'ಸಣ್ಣ ಮಟ್ಟದ / ಆರಂಭಿಕ ಸ್ಥಿತಿ', shortLabel: 'ಆರಂಭಿಕ ಸ್ಥಿತಿ' },
      worsening: { label: 'ಹದಗೆಡುತ್ತಿದೆ / ಹರಡುತ್ತಿದೆ', shortLabel: 'ಹದಗೆಡುತ್ತಿದೆ' },
      severe_hazard: { label: 'ತೀವ್ರ / ಅಪಾಯಕಾರಿ ಸ್ಥಿತಿ', shortLabel: 'ಅಪಾಯಕಾರಿ ಸ್ಥಿತಿ' },
    },
    priority: {
      critical: 'ಅತಿ ತುರ್ತು ಆದ್ಯತೆ',
      high: 'ಹೆಚ್ಚಿನ ಆದ್ಯತೆ',
      medium: 'ಮಧ್ಯಮ ಆದ್ಯತೆ',
      normal: 'ಸಾಮಾನ್ಯ ಆದ್ಯತೆ',
    },
    categories: {
      roads_potholes: {
        label: 'ರಸ್ತೆಗಳು ಮತ್ತು ಗುಂಡಿಗಳು',
        shortLabel: 'ರಸ್ತೆ ಮತ್ತು ಗುಂಡಿ',
        description: 'ರಸ್ತೆ ಗುಂಡಿಗಳು, ಹಾಳಾದ ಫುಟ್‌ಪಾತ್ ಮತ್ತು ರಸ್ತೆ ಕುಸಿತ',
      },
      garbage_waste: {
        label: 'ಕಸ ಮತ್ತು ಘನತ್ಯಾಜ್ಯ',
        shortLabel: 'ಕಸ ಮತ್ತು ತ್ಯಾಜ್ಯ',
        description: 'ಕಸದ ರಾಶಿ, ತುಂಬಿದ ಕಸದ ತೊಟ್ಟಿ ಮತ್ತು ತ್ಯಾಜ್ಯ ಸಂಗ್ರಹಣೆ ವಿಳಂಬ',
      },
      streetlights_electrical: {
        label: 'ಬೀದಿ ದೀಪ ಮತ್ತು ವಿದ್ಯುತ್',
        shortLabel: 'ಬೀದಿ ದೀಪಗಳು',
        description: 'ಉರಿಯದ ಬೀದಿ ದೀಪಗಳು, ತೆರೆದ ತಂತಿಗಳು ಮತ್ತು ವಾಲಿದ ಕಂಬಗಳು',
      },
      water_drainage: {
        label: 'ನೀರು ಮತ್ತು ಒಳಚರಂಡಿ',
        shortLabel: 'ನೀರು ಮತ್ತು ಚರಂಡಿ',
        description: 'ಒಡೆದ ನೀರಿನ ಪೈಪ್, ಚರಂಡಿ ತುಂಬಿ ಹರಿಯುವಿಕೆ ಮತ್ತು ಮಳೆನೀರು ನಿಲ್ಲುವಿಕೆ',
      },
    },
    citizen: {
      tabFeed: 'ಸಮುದಾಯ ಫೀಡ್',
      tabReport: 'ಹೊಸ ದೂರು ದಾಖಲಿಸಿ',
      tabMyReports: 'ನನ್ನ ದೂರುಗಳು',
      tabMap: 'ಬೆಂಗಳೂರು ನಕ್ಷೆ',
      workspaceLabel: 'ನಾಗರಿಕ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
      welcome: 'ಸ್ವಾಗತ',
      bengaluruReports: 'ಬೆಂಗಳೂರು ದೂರುಗಳು',
      myReportsCount: 'ನನ್ನ ದೂರುಗಳು',
      needsVerification: 'ಪರಿಶೀಲನೆಗೆ ಬಾಕಿ',
      verifiedFixed: 'ಪರಿಹರಿಸಲಾಗಿದೆ',
      reportNewBtn: 'ಹೊಸ ದೂರು ದಾಖಲಿಸಿ',
      sortUpvotes: 'ವಿಂಗಡಿಸಿ: ಹೆಚ್ಚು ಅಪ್‌ವೋಟ್',
      sortNewest: 'ವಿಂಗಡಿಸಿ: ಇತ್ತೀಚಿನವು',
      sortPriority: 'ವಿಂಗಡಿಸಿ: ಹೆಚ್ಚಿನ ಆದ್ಯತೆ',
      myReportsTitle: 'ನಾನು ದಾಖಲಿಸಿದ ದೂರುಗಳು',
      myReportsSubtitle: 'ಸ್ಥಿತಿಗತಿ ಗಮನಿಸಿ, ಅಧಿಕಾರಿಗಳ ದುರಸ್ತಿ ಫೋಟೋ ನೋಡಿ ಮತ್ತು ಪರಿಶೀಲಿಸಿ.',
      reportAnotherBtn: 'ಮತ್ತೊಂದು ದೂರು ದಾಖಲಿಸಿ',
      noMyReportsTitle: 'ನೀವು ಇನ್ನೂ ಯಾವುದೇ ದೂರುಗಳನ್ನು ಸಲ್ಲಿಸಿಲ್ಲ.',
      noMyReportsDesc:
        'ನಿಮ್ಮ ವಾರ್ಡ್‌ನಲ್ಲಿ ರಸ್ತೆ ಗುಂಡಿ, ಕಸದ ರಾಶಿ, ಹಾಳಾದ ಬೀದಿ ದೀಪ ಅಥವಾ ನೀರಿನ ಸೋರಿಕೆ ಕಂಡುಬಂದಿದೆಯೇ? ಈಗಲೇ ದಾಖಲಿಸಿ.',
      mapSubtitle:
        'ಫೋಟೋ ನೋಡಲು, ಧ್ವನಿ ಸಂದೇಶ ಕೇಳಲು, ಅಪ್‌ವೋಟ್ ಮಾಡಲು ಅಥವಾ ದುರಸ್ತಿ ಪರಿಶೀಲಿಸಲು ಪಿನ್ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ.',
      dismiss: 'ಮುಚ್ಚಿ',
      submittedBanner: (id) =>
        `ದೂರು ${id} ಜನಸ್ಪಂದನದಲ್ಲಿ ದಾಖಲಾಗಿದೆ ಮತ್ತು ಸಂಬಂಧಿತ ಬೆಂಗಳೂರು ಇಲಾಖೆಗೆ ಕಳುಹಿಸಲಾಗಿದೆ.`,
    },
    reportForm: {
      heading: 'ಬೆಂಗಳೂರಿನಲ್ಲಿ ನಾಗರಿಕ ಸಮಸ್ಯೆ ದಾಖಲಿಸಿ',
      subheading:
        'ಸ್ಥಳದ ಫೋಟೋ, ಐಚ್ಛಿಕ ಧ್ವನಿ ಸಂದೇಶ ಮತ್ತು ನಿಖರ GPS ಸ್ಥಳವನ್ನು ಸೇರಿಸಿ. ನಿಮ್ಮ ದೂರು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಸಂಬಂಧಿತ ಇಲಾಖೆಗೆ ತಲುಪುತ್ತದೆ.',
      step1: '1. ಸಮಸ್ಯೆಯ ವಿಭಾಗ ಆಯ್ಕೆಮಾಡಿ',
      autoRoutedDept: 'ಸ್ವಯಂ ನಿಯೋಜಿತ ಇಲಾಖೆ',
      step2: '2. ಸಮಸ್ಯೆಯ ವಿವರಗಳು',
      issueTitle: 'ಸಮಸ್ಯೆಯ ಶೀರ್ಷಿಕೆ',
      issueTitlePlaceholder: 'ಉದಾ: 100 ಅಡಿ ರಸ್ತೆ ಜಂಕ್ಷನ್ ಬಳಿ ನೀರು ತುಂಬಿದ ದೊಡ್ಡ ಗುಂಡಿ',
      description: 'ವಿವರಣೆ ಮತ್ತು ಪರಿಣಾಮ',
      descriptionPlaceholder:
        'ಈ ಸಮಸ್ಯೆ ಎಷ್ಟು ದಿನಗಳಿಂದ ಇದೆ, ಪಾದಚಾರಿಗಳು ಅಥವಾ ವಾಹನ ಸವಾರರಿಗೆ ಆಗುತ್ತಿರುವ ತೊಂದರೆ ವಿವರಿಸಿ.',
      urgency: 'ತೀವ್ರತೆ ಮಟ್ಟ',
      conditionLabel: 'ಸಮಸ್ಯೆಯ ಪ್ರಸ್ತುತ ಸ್ಥಿತಿ',
      priorityHint:
        'ನೆರೆಹೊರೆಯವರ ಬೆಂಬಲ, ತೀವ್ರತೆ ಮತ್ತು ಸಮಸ್ಯೆಯ ಸ್ಥಿತಿಗೆ ಅನುಗುಣವಾಗಿ ದೂರಿನ ಆದ್ಯತೆ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಹೆಚ್ಚುತ್ತದೆ.',
      step3: '3. ಫೋಟೋ ಮತ್ತು ಧ್ವನಿ ಪುರಾವೆ',
      streetPhoto: 'ರಸ್ತೆಯ ಫೋಟೋ ಪುರಾವೆ',
      remove: 'ತೆಗೆದುಹಾಕಿ',
      uploadOrCapture: 'ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಅಥವಾ ಸೆರೆಹಿಡಿಯಿರಿ',
      compressingPhoto: 'ಫೋಟೋ ಸಂಸ್ಕರಿಸಲಾಗುತ್ತಿದೆ...',
      photoHint: 'JPG, PNG ಅಥವಾ WebP · ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಸುರಕ್ಷಿತವಾಗಿ ಉಳಿಸಲಾಗುತ್ತದೆ',
      voiceNoteLabel: 'ಧ್ವನಿ ಸಂದೇಶ (ಐಚ್ಛಿಕ · ಕನ್ನಡ / ಇಂಗ್ಲಿಷ್ / ಹಿಂದಿ)',
      delete: 'ಅಳಿಸಿ',
      recordingNow: 'ಧ್ವನಿ ರೆಕಾರ್ಡ್ ಆಗುತ್ತಿದೆ...',
      stop: 'ನಿಲ್ಲಿಸಿ',
      recordVoiceBtn: 'ಧ್ವನಿ ಸಂದೇಶ ರೆಕಾರ್ಡ್ ಮಾಡಿ (60 ಸೆಕೆಂಡ್ ವರೆಗೆ)',
      voiceSavedHint: (sec) => `ಧ್ವನಿ ಸಂದೇಶ ಉಳಿಸಲಾಗಿದೆ (${sec} ಸೆ.) · ಪೇಜ್ ರಿಫ್ರೆಶ್ ಆದರೂ ಉಳಿಯುತ್ತದೆ`,
      step4: '4. ಬೆಂಗಳೂರು ವಾರ್ಡ್ ಮತ್ತು ನಿಖರ GPS ಪಿನ್',
      locationHint: 'ವಾರ್ಡ್ ಆಯ್ಕೆಮಾಡಿ, GPS ಪತ್ತೆಹಚ್ಚಿ ಅಥವಾ ನಕ್ಷೆಯ ಮೇಲೆ ನೇರವಾಗಿ ಪಿನ್ ಇರಿಸಿ.',
      detectGpsBtn: 'ನನ್ನ GPS ಸ್ಥಳ ಪತ್ತೆಹಚ್ಚಿ',
      detectingGps: 'GPS ಪತ್ತೆಹಚ್ಚಲಾಗುತ್ತಿದೆ...',
      wardLabel: 'ಬೆಂಗಳೂರು ವಾರ್ಡ್ / ಪ್ರದೇಶ',
      landmarkLabel: 'ರಸ್ತೆಯ ಹೆಸರು / ಹತ್ತಿರದ ಗುರುತು',
      landmarkPlaceholder: 'ಉದಾ: ಮೆಟ್ರೋ ಪಿಲ್ಲರ್ 42 ಎದುರು, 12ನೇ ಮೇನ್',
      mapTip: 'ಸಲಹೆ: ನಿಖರ ಸ್ಥಳಕ್ಕಾಗಿ ನಕ್ಷೆಯ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ ಅಥವಾ ಪಿನ್ ಅನ್ನು ಎಳೆಯಿರಿ.',
      selectedPin: 'ಆಯ್ಕೆಮಾಡಿದ ಪಿನ್',
      duplicateAlert: '250 ಮೀಟರ್ ಒಳಗೆ ಇದೇ ರೀತಿಯ ದೂರು ಈಗಾಗಲೇ ಇದೆ — ಅಪ್‌ವೋಟ್ ಮಾಡಿ ಬೆಂಬಲಿಸಿ',
      submitBtn: 'ನಾಗರಿಕ ದೂರು ಸಲ್ಲಿಸಿ',
      submittingBtn: 'ದೂರು ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ...',
    },
    authority: {
      tabQueue: 'ಕಾರ್ಯಪಟ್ಟಿ',
      tabResolved: 'ಪುರಾವೆ ಮತ್ತು ಪರಿಶೀಲಿತ',
      tabMap: 'ಬೆಂಗಳೂರು ನಕ್ಷೆ',
      consoleLabel: 'ನಾಗರಿಕ ಅಧಿಕಾರಿ ಕನ್ಸೋಲ್',
      officerPrefix: 'ಅಧಿಕಾರಿ',
      myDepartment: 'ನನ್ನ ಇಲಾಖೆ',
      allBengaluru: 'ಎಲ್ಲಾ ಬೆಂಗಳೂರು',
      newReported: 'ಹೊಸ ದೂರುಗಳು',
      inProgress: 'ಪ್ರಗತಿಯಲ್ಲಿದೆ',
      reopened: 'ಮರು-ತೆರೆಯಲಾಗಿದೆ',
      pendingVerification: 'ಪರಿಶೀಲನೆಗೆ ಬಾಕಿ',
      verifiedFixed: 'ಪರಿಶೀಲಿಸಿ ಪರಿಹರಿಸಲಾಗಿದೆ',
      sortedNote: 'ಮರು-ತೆರೆದ ದೂರುಗಳು ಮತ್ತು ಹೆಚ್ಚು ಅಪ್‌ವೋಟ್ ಪ್ರಕಾರ ವಿಂಗಡಿಸಲಾಗಿದೆ',
      emptyAssignedTitle: 'ಇನ್ನೂ ಯಾವುದೇ ನಾಗರಿಕ ದೂರುಗಳು ನಿಯೋಜನೆಯಾಗಿಲ್ಲ.',
      emptyFilteredTitle: 'ಆಯ್ಕೆಮಾಡಿದ ಫಿಲ್ಟರ್‌ಗೆ ಯಾವುದೇ ದೂರುಗಳಿಲ್ಲ.',
      markInProgress: 'ಪ್ರಗತಿಯಲ್ಲಿದೆ ಎಂದು ಗುರುತಿಸಿ',
      uploadProof: 'ದುರಸ್ತಿ ನಂತರದ ಫೋಟೋ ಅಪ್‌ಲೋಡ್',
      inspectAudit: 'ಪೂರ್ಣ ವಿವರ ನೋಡಿ',
      modalProgressTitle: 'ದೂರು ಸ್ವೀಕರಿಸಿ ಪ್ರಗತಿಯಲ್ಲಿದೆ ಎಂದು ಗುರುತಿಸಿ',
      modalResolveTitle: 'ಪರಿಹಾರ ಮತ್ತು ದುರಸ್ತಿ ನಂತರದ ಫೋಟೋ ಸಲ್ಲಿಸಿ',
      targetDateLabel: 'ಅಂದಾಜು ಪೂರ್ಣಗೊಳಿಸುವ ದಿನಾಂಕ (ಐಚ್ಛಿಕ)',
      afterPhotoLabel: 'ದುರಸ್ತಿ ನಂತರದ ರಸ್ತೆ ಫೋಟೋ (ಕಡ್ಡಾಯ)',
      uploadAfterPhoto: 'ದುರಸ್ತಿ ನಂತರದ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ',
      remarksLabel: 'ಅಧಿಕೃತ ಕಾರ್ಯ ಟಿಪ್ಪಣಿ',
      cancel: 'ರದ್ದುಮಾಡಿ',
      confirmInProgress: 'ಪ್ರಗತಿಯಲ್ಲಿದೆ ದೃಢೀಕರಿಸಿ',
      submitForVerification: 'ನಾಗರಿಕ ಪರಿಶೀಲನೆಗೆ ಸಲ್ಲಿಸಿ',
    },
    admin: {
      tabOverview: 'ಅವಲೋಕನ',
      tabIssues: 'ಎಲ್ಲಾ ದೂರುಗಳು',
      tabUsers: 'ಬಳಕೆದಾರರು',
      tabMap: 'ಬೆಂಗಳೂರು ನಕ್ಷೆ',
      consoleLabel: 'ಸಿಸ್ಟಮ್ ಅಡ್ಮಿನ್ ಕನ್ಸೋಲ್ · ಬೆಂಗಳೂರು ನಗರವ್ಯಾಪಿ ಮೇಲ್ವಿಚಾರಣೆ',
      exportAudit: 'ಆಡಿಟ್ JSON ಡೌನ್‌ಲೋಡ್',
      resetData: 'ಸ್ಥಳೀಯ ಡೇಟಾ ಮರುಹೊಂದಿಸಿ',
      totalReports: 'ಒಟ್ಟು ದೂರುಗಳು',
      activeOpen: 'ಸಕ್ರಿಯ / ತೆರೆದಿರುವವು',
      pendingVerify: 'ಪರಿಶೀಲನೆಗೆ ಬಾಕಿ',
      verifiedFixed: 'ಪರಿಶೀಲಿಸಿ ಪರಿಹರಿಸಲಾಗಿದೆ',
      registeredUsers: 'ನೋಂದಾಯಿತ ಬಳಕೆದಾರರು',
      totalUpvotes: 'ಒಟ್ಟು ಅಪ್‌ವೋಟ್‌ಗಳು',
      deptMatrixTitle: 'ಇಲಾಖಾವಾರು ಹೊಣೆಗಾರಿಕೆ ವರದಿ',
      deptMatrixSub: 'ನಾಗರಿಕ-ಪರಿಶೀಲಿತ ಪರಿಹಾರಗಳ ಆಧಾರದ ಮೇಲೆ BBMP, BESCOM, BWSSB ಲೈವ್ ಅಂಕಿಅಂಶ.',
      wardDistTitle: 'ವಾರ್ಡ್ ಮಟ್ಟದ ಸಮಸ್ಯೆಗಳ ವಿವರ',
      wardEmpty: 'ಇನ್ನೂ ಯಾವುದೇ ವಾರ್ಡ್ ಚಟುವಟಿಕೆ ದಾಖಲಾಗಿಲ್ಲ.',
      allRoles: 'ಎಲ್ಲಾ ಪಾತ್ರಗಳು',
      suspend: 'ಅಮಾನತು',
      activate: 'ಸಕ್ರಿಯಗೊಳಿಸಿ',
    },
    issueCard: {
      beforeAfter: 'ಮೊದಲು ಮತ್ತು ನಂತರದ ಫೋಟೋ',
      voiceAttached: 'ಧ್ವನಿ ಸಂದೇಶ ಲಗತ್ತಿಸಲಾಗಿದೆ',
      upvote: 'ಬೆಂಬಲ',
      upvotes: 'ಬೆಂಬಲಿಗರು',
      verifyFix: 'ದುರಸ್ತಿ ಪರಿಶೀಲಿಸಿ',
      inspectDetails: 'ವಿವರ ನೋಡಿ',
    },
    issueDetail: {
      deptCategory: 'ಇಲಾಖೆ ಮತ್ತು ವಿಭಾಗ',
      wardLandmark: 'ಬೆಂಗಳೂರು ವಾರ್ಡ್ ಮತ್ತು ಗುರುತು',
      gpsCoords: 'GPS ನಿರ್ದೇಶಾಂಕಗಳು',
      reportedBy: 'ದಾಖಲಿಸಿದವರು',
      citizenDesc: 'ನಾಗರಿಕರ ವಿವರಣೆ',
      voiceHeading: 'ರೆಕಾರ್ಡ್ ಮಾಡಿದ ಧ್ವನಿ ಸಂದೇಶ',
      beforeAfterHeading: 'ಮೊದಲು ಮತ್ತು ನಂತರದ ದುರಸ್ತಿ ಪುರಾವೆ',
      beforeOnlyHeading: 'ದುರಸ್ತಿಗೂ ಮುನ್ನ ನಾಗರಿಕರ ಪುರಾವೆ',
      beforeLabel: 'ದೂರು ದಾಖಲಿಸಿದ ಫೋಟೋ (ಮೊದಲು)',
      afterLabel: 'ಅಧಿಕಾರಿಗಳ ದುರಸ್ತಿ ಪುರಾವೆ (ನಂತರ)',
      officialUpdate: 'ಅಧಿಕೃತ ಅಪ್‌ಡೇಟ್',
      verifyHeading: 'ನಾಗರಿಕ ದುರಸ್ತಿ ಪರಿಶೀಲನೆ',
      verifyPrompt:
        'ಮೇಲಿನ ಮೊದಲು ಮತ್ತು ನಂತರದ ಫೋಟೋಗಳನ್ನು ಹೋಲಿಸಿ. ರಸ್ತೆಯಲ್ಲಿ ಸಮಸ್ಯೆ ನಿಜವಾಗಿಯೂ ಪರಿಹಾರವಾಗಿದೆಯೇ?',
      confirmFixedBtn: 'ಪರಿಹರಿಸಲಾಗಿದೆ ಎಂದು ದೃಢೀಕರಿಸಿ',
      reopenBtn: 'ಪರಿಹಾರವಾಗಿಲ್ಲ — ಮರು-ತೆರೆಯಿರಿ',
      upvotedByYou: 'ನೀವು ಬೆಂಬಲಿಸಿದ್ದೀರಿ',
      upvotePriority: 'ನೆರೆಹೊರೆಯವರಿಗೆ ಬೆಂಬಲಿಸಿ',
      auditTrail: 'ಹೊಣೆಗಾರಿಕೆ ಆಡಿಟ್ ಇತಿಹಾಸ',
    },
    chatbot: {
      launcherLabel: 'ಸಹಾಯ',
      title: 'ಜನಸ್ಪಂದನ ಸಹಾಯ',
      subtitle: 'ಬೆಂಗಳೂರು ನಾಗರಿಕ ಸಹಾಯಕ · ಕನ್ನಡ / EN',
      placeholder: 'ಕನ್ನಡ ಅಥವಾ English ನಲ್ಲಿ ಕೇಳಿ (ಉದಾ: ರಸ್ತೆ ಗುಂಡಿ, BLR-2026-0001)...',
      send: 'ಕಳುಹಿಸಿ',
      clear: 'ತೆರವು',
      greeting:
        'ನಮಸ್ಕಾರ! ನಾನು ಜನಸ್ಪಂದನ ಸಹಾಯ. ಬೆಂಗಳೂರಿನ ನಾಗರಿಕ ಸಮಸ್ಯೆ ದಾಖಲಿಸುವುದು, ಲೈವ್ ಅಂಕಿಅಂಶ, ದೂರು ಸಂಖ್ಯೆ (ಉದಾ: BLR-2026-0001) ಸ್ಥಿತಿಗತಿ ಅಥವಾ BBMP, BESCOM, BWSSB ಸಹಾಯಕ್ಕಾಗಿ ನನ್ನನ್ನು ಕೇಳಿ.',
      quickPrompts: [
        'ದೂರು ದಾಖಲಿಸುವುದು ಹೇಗೆ?',
        'ಬೆಂಗಳೂರು ಲೈವ್ ಅಂಕಿಅಂಶ',
        'BBMP / BESCOM / BWSSB ಸಹಾಯ',
        'ಪರಿಶೀಲನೆ ಹೇಗೆ ನಡೆಯುತ್ತದೆ?',
      ],
      actionReport: 'ಸಮಸ್ಯೆ ದಾಖಲಿಸಿ',
      actionSignIn: 'ಸೈನ್ ಇನ್ / ನೋಂದಣಿ',
      actionOpenIssue: 'ದೂರು ಪರಿಶೀಲಿಸಿ',
      actionLiveMap: 'ಲೈವ್ ನಕ್ಷೆ ನೋಡಿ',
    },
  },
};
