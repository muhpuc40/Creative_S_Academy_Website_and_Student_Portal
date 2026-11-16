// Shapes used by student login / sign-up (Laravel /api/v1/student/...).

export type Student = {
  public_id: string;
  name: string;
  email: string;
  phone: string | null;
  avatar: string | null;
  status: string;
  last_login_at: string | null;
};

/** Where the one-time code can be sent ("masked" = email/phone with the middle hidden). */
export type CodeOption = { channel: "email" | "sms"; masked: string };

/** A signed-in device, shown when the device limit is reached. */
export type ActiveDevice = {
  id: number;
  device_name: string | null;
  platform: string | null;
  browser: string | null;
  last_used_at: string | null;
};

/** What the /api/auth/* route handlers send back to the browser. The token never leaves the server. */
export type AuthResult =
  | { status: "signed_in" }
  | { status: "otp"; challenge_id: string; options: CodeOption[] }
  | { status: "device_limit"; limit: number; devices: ActiveDevice[] };
