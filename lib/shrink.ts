/** Verkleint een foto in de browser. Zo gaat uploaden snel en verdwijnen locatiegegevens uit de foto. */
export async function shrink(file: File, max = 2000): Promise<{ file: File; width: number; height: number }> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const k = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * k);
  canvas.height = Math.round(bitmap.height * k);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/jpeg", 0.85));
  if (!blob) throw new Error("leeg");
  return { file: new File([blob], "foto.jpg", { type: "image/jpeg" }), width: canvas.width, height: canvas.height };
}
