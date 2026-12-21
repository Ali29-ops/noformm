"use client";

import { type FormEvent, type ReactNode, useState } from "react";
import { unstable_rethrow } from "next/navigation";
import { preparePhotoUpload } from "@/lib/prepare-photo-upload";
import { saveScene } from "./actions";
import { errorMessage } from "@/lib/user-error";

export function SceneEditorForm({
  children,
  submitLabel,
  buttonClass,
}: {
  children: ReactNode;
  submitLabel: string;
  buttonClass: string;
}) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const photo = data.get("photo");
    setError("");
    setPending(true);
    try {
      if (photo instanceof File && photo.size > 0) {
        if (photo.type === "image/gif") throw new Error("Choose a JPEG, PNG, WebP or AVIF image.");
        data.set("photo", await preparePhotoUpload(photo));
      } else {
        data.delete("photo");
      }
      const result = await saveScene(data);
      if (result?.error) setError(result.error);
    } catch (error) {
      unstable_rethrow(error);
      const message = errorMessage(error, "");
      setError(
        message && !/Server Components render|unexpected response/i.test(message)
          ? message
          : "Could not save this styling photo. Please try again.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <form method="post" onSubmit={submit} className="mt-5 space-y-5">
      {children}
      {error ? (
        <p role="alert" className="text-sm text-burgundy">
          {error}
        </p>
      ) : null}
      <button className={`${buttonClass} min-h-11 w-full sm:w-auto`} disabled={pending}>
        {pending ? "Saving photo…" : submitLabel}
      </button>
    </form>
  );
}
