import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getServerSession } from "@/src/lib/auth-server";
import { UploadFlow } from "@/src/components/upload/UploadFlow";

export default async function HomePage() {
  const session = await getServerSession(await headers());
  if (!session) {
    redirect("/auth/login");
  }

  return <UploadFlow />;
}
