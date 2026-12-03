import EmptyState from "@/components/news/EmptyState";

export default function StoryNotFound() {
  return (
    <EmptyState
      title="This story is no longer available"
      message="Stories leave our feeds after a while. Find the latest coverage on the front page or search for it."
      action={{ href: "/search", label: "Search the news" }}
    />
  );
}
