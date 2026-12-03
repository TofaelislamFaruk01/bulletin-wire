import EmptyState from "@/components/news/EmptyState";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <EmptyState
      title="We couldn't find that page"
      message="The link may be broken, or the page may have moved."
      action={{ href: "/", label: "Go to the front page" }}
    />
  );
}
