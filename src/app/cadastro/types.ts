export type SignUpState = {
  status: "idle" | "error" | "success";
  message?: string;
  requiresEmailConfirmation?: boolean;
  fieldErrors?: Partial<
    Record<
      | "displayName"
      | "username"
      | "email"
      | "password"
      | "confirmPassword"
      | "terms",
      string
    >
  >;
};

export const initialSignUpState: SignUpState = { status: "idle" };
