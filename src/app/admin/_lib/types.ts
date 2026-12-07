/** Result shape shared by every Council OS server action (useActionState-friendly). */
export type ActionState = {
  ok?: boolean;
  error?: string;
  message?: string;
  fieldErrors?: Record<string, string>;
  /** One-time values to show the operator (e.g. a temporary password). Never persisted client-side. */
  secret?: { label: string; value: string }[];
  /** Incremented on success so client forms can reset themselves. */
  nonce?: number;
};

export const DENIED: ActionState = { error: "Энэ үйлдлийг хийх эрх танд алга, эсвэл нэвтрэлтийн хугацаа дууссан байна. Хуудсаа шинэчилнэ үү." };
