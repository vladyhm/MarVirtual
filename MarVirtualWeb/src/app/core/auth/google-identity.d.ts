export interface GoogleCredentialResponse {
  credential: string;
}

export interface GoogleIdentityOptions {
  client_id: string;
  nonce: string;
  callback: (response: GoogleCredentialResponse) => void;
  auto_select?: boolean;
  button_auto_select?: boolean;
  cancel_on_tap_outside?: boolean;
  context?: 'signin' | 'signup' | 'use';
  ux_mode?: 'popup' | 'redirect';
  use_fedcm_for_button?: boolean;
}

export interface GoogleButtonOptions {
  type: 'standard';
  theme: 'outline';
  size: 'large';
  text: 'continue_with';
  shape: 'rectangular';
  logo_alignment: 'left';
  width: number;
  locale: 'es';
}

export interface GoogleIdentityApi {
  initialize(options: GoogleIdentityOptions): void;
  renderButton(parent: HTMLElement, options: GoogleButtonOptions): void;
  cancel(): void;
}

declare global {
  interface Window {
    google?: { accounts?: { id?: GoogleIdentityApi } };
  }
}

export {};
