export type DeleteVideoState = {
  status: "idle" | "error";
  message?: string;
};

export const initialDeleteVideoState: DeleteVideoState = { status: "idle" };
