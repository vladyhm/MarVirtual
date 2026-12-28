import { CompanyRegistrationChatMetadata, CompanyRegistrationSnapshot } from './company-registration.models';

export interface RagChatRequest {
  question: string;
  conversationId: string | null;
  companyRegistration?: CompanyRegistrationChatMetadata;
}

export interface RagChatResponse {
  conversationId: string;
  intent: string;
  answer: string;
  users: RagChatUserAccess[];
  candidates: RagChatCandidate[];
  clarificationRequired: boolean;
  presentation?: RagChatPresentation | null;
}

export interface RagChatUserAccess {
  name: string;
  userName: string;
  isActive: boolean;
  isBlocked: boolean;
  isDeleted: boolean;
  emailActivated: boolean;
  salesActivationStatus: boolean | null;
  isApplicationMember: boolean;
  isMembershipActive: boolean;
  roles: string[];
  screens: RagChatScreenAccess[];
}

export interface RagChatScreenAccess {
  code: string;
  title: string | null;
  route: string;
  isActive: boolean;
  isGranted: boolean;
  isEffective: boolean;
}

export interface RagChatCandidate {
  name: string;
  userName: string;
}

export interface RagChatConversation {
  conversationId: string;
  title: string;
  updatedAt: string;
}

export interface RagChatMessage {
  role: 'user' | 'assistant';
  content: string;
  intent: string | null;
  createdAt: string;
  presentation?: RagChatPresentation | null;
}

export interface RagChatConversationDetail {
  conversation: RagChatConversation;
  messages: RagChatMessage[];
}

export interface RagCatalogSummary {
  applications: number;
  screens: number;
  roles: number;
  users: number;
  devices: number;
}

export interface RagChatApiError {
  code: string;
  message: string;
  companyRegistration?: CompanyRegistrationSnapshot | null;
  snapshot?: CompanyRegistrationSnapshot | null;
}

export interface RagChatPresentation {
  kind: 'results' | 'empty' | 'clarification' | 'message' | 'company_registration';
  heading: string;
  items?: string[] | null;
  groups?: RagPresentationGroup[] | null;
  suggestion?: string | null;
  selectionVersion?: number | null;
  selectableContent?: RagChatSelectableContent | null;
  companyRegistration?: CompanyRegistrationSnapshot | null;
}

export interface RagPresentationGroup {
  heading: string;
  commonAttributes?: string | null;
  items: string[];
}

export type ClipboardEntityType =
  | 'COMPANY'
  | 'APPLICATION'
  | 'SCREEN'
  | 'ROLE'
  | 'USER'
  | 'DEVICE';

export interface ClipboardEntityReference {
  entityType: ClipboardEntityType;
  entityId: string;
  displayLabel: string;
  insertionText: string;
}

export interface RagChatRichTextFragment {
  text: string;
  entity?: ClipboardEntityReference | null;
}

export type RagChatRichText = RagChatRichTextFragment[];

export interface RagChatSelectableGroup {
  heading: RagChatRichText;
  commonAttributes?: RagChatRichText | null;
  items: RagChatRichText[];
}

export interface RagChatSelectableContent {
  heading: RagChatRichText;
  items?: RagChatRichText[] | null;
  groups?: RagChatSelectableGroup[] | null;
  suggestion?: string | null;
}
