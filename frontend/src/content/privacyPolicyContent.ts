export const PRIVACY_OPERATOR = {
  name: 'Tolnai-Tóth Zétény (GridBase)',
  contactEmail: 'gridbasemail@gmail.com',
  postalAddress: '',
  lastUpdated: '20 July 2026',
} as const

export interface PrivacySection {
  id: string
  title: string
  body: string[]
}

export const PRIVACY_SECTIONS: PrivacySection[] = [
  {
    id: 'who-we-are',
    title: 'Who we are',
    body: [
      `${PRIVACY_OPERATOR.name} ("we", "us", or "our") operates the GridBase platform for motorsport group management — sim racing leagues, karting championships, track day crews, and similar communities.`,
      `We are the data controller for personal data processed through GridBase. For privacy-related questions or requests, contact us at ${PRIVACY_OPERATOR.contactEmail}.`,
      ...(PRIVACY_OPERATOR.postalAddress
        ? [`Postal address: ${PRIVACY_OPERATOR.postalAddress}.`]
        : []),
    ],
  },
  {
    id: 'what-we-collect',
    title: 'What we collect',
    body: [
      'Account information: username, email address, and password (stored in hashed form). We also store optional profile details you choose to provide, such as nationality and an avatar image.',
      'Authentication data: when you log in, we issue a JSON Web Token (JWT) that is stored in your browser. We also cache basic account details locally so you stay signed in.',
      'League activity: when you join or manage leagues, we process membership status, join applications, race results, standings, and in-app messages between users (including sender, recipient, and timestamps).',
      'Uploaded content: profile avatars and league images you upload are stored on our servers.',
      'Technical data: we may process standard server logs (such as IP address, browser type, and request timestamps) needed to operate and secure the service.',
      'We do not collect payment information, government ID numbers, or precise location data through GridBase today.',
    ],
  },
  {
    id: 'legal-bases',
    title: 'Why we process your data (legal bases)',
    body: [
      'Performance of a contract: we process account and league data to create and maintain your account, provide league management features, and deliver the service you signed up for.',
      'Legitimate interests: we process certain data to keep GridBase secure, prevent abuse, troubleshoot issues, and improve reliability. Where we rely on legitimate interests, we balance those interests against your rights.',
      'Consent: where required, we ask for your consent — for example, by acknowledging this Privacy Policy when you create an account.',
      'Legal obligation: we may process or retain data when required to comply with applicable law.',
    ],
  },
  {
    id: 'how-we-use-data',
    title: 'How we use your data',
    body: [
      'Authenticate you and maintain your session.',
      'Display your profile to other users within leagues and related features.',
      'Manage league memberships, applications, calendars, results, and standings.',
      'Send transactional emails such as email verification and password reset links.',
      'Deliver in-app notifications and league messages.',
      'Protect the platform against fraud, unauthorized access, and misuse.',
      'We do not use your personal data for third-party advertising or sell your data.',
    ],
  },
  {
    id: 'storage-retention',
    title: 'Storage and retention',
    body: [
      'Your data is stored in a PostgreSQL database and, where applicable, as files on our servers (for example, uploaded avatars and league images).',
      'We retain account and profile data for as long as your account is active. If you delete your account or request erasure, we will delete or anonymize your personal data unless we must retain it for legal, security, or dispute-resolution purposes.',
      'Authentication tokens expire after 24 hours. Email verification and password reset tokens are short-lived and removed after use or expiry.',
      'Server logs are retained only as long as needed for security and operational purposes.',
    ],
  },
  {
    id: 'third-parties',
    title: 'Third parties and processors',
    body: [
      'We use infrastructure and service providers to host GridBase, store data, and send email (for example, an SMTP provider configured in our environment). These providers process data on our instructions and only as needed to deliver the service.',
      'League administrators may see your username, profile details, and league-related activity within leagues you join. Other members may see information you share through public league features.',
      'If a league includes an external link (such as a Discord invite URL), that third-party service has its own privacy practices. We do not control how external sites handle your data.',
      'We do not share your personal data with advertisers or data brokers.',
    ],
  },
  {
    id: 'cookies-storage',
    title: 'Cookies and local storage',
    body: [
      'GridBase does not use tracking or advertising cookies.',
      'We store your authentication token and a cached copy of your user profile in your browser\'s local storage so you remain signed in between visits. You can clear this data at any time by signing out or clearing site data in your browser settings.',
      'Because we do not use non-essential cookies, no separate cookie consent banner is required for current GridBase functionality.',
    ],
  },
  {
    id: 'your-rights',
    title: 'Your rights under GDPR',
    body: [
      'If you are in the European Economic Area or UK, you have the following rights regarding your personal data:',
      'Access — request a copy of the personal data we hold about you.',
      'Rectification — ask us to correct inaccurate or incomplete data.',
      'Erasure — request deletion of your personal data in certain circumstances.',
      'Restriction — ask us to limit how we use your data in certain circumstances.',
      'Portability — receive your data in a structured, commonly used format where applicable.',
      'Objection — object to processing based on legitimate interests in certain circumstances.',
      'Withdraw consent — where processing is based on consent, you may withdraw it at any time without affecting prior lawful processing.',
      'Lodge a complaint — you may complain to your local data protection supervisory authority if you believe we have handled your data unlawfully.',
    ],
  },
  {
    id: 'exercise-rights',
    title: 'How to exercise your rights',
    body: [
      `Email us at ${PRIVACY_OPERATOR.contactEmail} with your request. We may need to verify your identity before responding.`,
      'We aim to respond within one month, as required by GDPR. Complex requests may take longer, in which case we will notify you.',
      'You can update your username and nationality from your profile settings. You can change or remove your avatar from your profile as well.',
    ],
  },
  {
    id: 'security',
    title: 'Security',
    body: [
      'Passwords are hashed using BCrypt before storage. We never store or transmit plain-text passwords.',
      'API access to protected features requires a valid JWT sent in the Authorization header.',
      'We expect GridBase to be accessed over HTTPS in production to protect data in transit.',
      'No method of transmission or storage is completely secure. We work to apply reasonable safeguards, but cannot guarantee absolute security.',
    ],
  },
  {
    id: 'children',
    title: 'Children',
    body: [
      'GridBase is not directed at children under 16. We do not knowingly collect personal data from anyone under 16. If you believe a child has provided us personal data, contact us and we will take steps to delete it.',
    ],
  },
  {
    id: 'changes',
    title: 'Changes to this policy',
    body: [
      'We may update this Privacy Policy from time to time. When we do, we will revise the "Last updated" date at the top of this page.',
      'If changes are material, we may provide additional notice (for example, by email or an in-app message). Continued use of GridBase after an update means you acknowledge the revised policy.',
    ],
  },
]
