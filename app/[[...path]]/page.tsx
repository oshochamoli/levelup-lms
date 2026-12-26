import { App } from "@/components/App";
import { getCourse } from "@/lib/course";

// The course is the same for everyone, so pages can be served from the cache.
export const dynamic = "force-static";

/** Every address loads the same course. The screen is chosen in the browser, where progress lives. */
export default async function Page() {
  return <App course={await getCourse()} />;
}
