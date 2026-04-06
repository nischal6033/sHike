export const Routes = {
  // Auth stack
  WELCOME: 'Welcome',
  SIGN_IN: 'SignIn',
  SIGN_UP: 'SignUp',
  EMAIL_VERIFY: 'EmailVerify',
  PHONE_VERIFY: 'PhoneVerify',
  TWO_FACTOR: 'TwoFactor',
  FORGOT_PASSWORD: 'ForgotPassword',

  // Main tabs
  DISCOVERY: 'Discovery',
  MY_HIKES: 'MyHikes',
  MESSAGES: 'Messages',
  PROFILE: 'Profile',

  // Hike stack
  HIKE_DETAIL: 'HikeDetail',
  HIKE_CREATE: 'HikeCreate',
  HIKE_EDIT: 'HikeEdit',
  HIKE_MANAGE: 'HikeManage',
  HIKE_MAP: 'HikeMap',

  // Message stack
  CONVERSATION_LIST: 'ConversationList',
  CHAT: 'Chat',

  // Profile stack
  PROFILE_VIEW: 'ProfileView',
  PROFILE_EDIT: 'EditProfile',
  VERIFICATION: 'Verification',
  EMERGENCY_CONTACTS: 'EmergencyContacts',
  RATINGS: 'Ratings',
} as const;

export type RouteName = (typeof Routes)[keyof typeof Routes];
