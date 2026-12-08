import { error } from "@sveltejs/kit";
import { renderMarkdown } from "#lib/utils/markdown";
import { getAllProjects } from "#lib/server/projects";

export const load = async ({ params }) => {
  const all = await getAllProjects();
  const index = all.findIndex((p) => p.slug === params.slug);
  if (index === -1) error(404, "Project not found");

  const project = all[index];
  return {
    project,
    index,
    total: all.length,
    html: renderMarkdown(project.description),
    prev: all[index - 1]
      ? { slug: all[index - 1].slug, title: all[index - 1].title }
      : null,
    next: all[index + 1]
      ? { slug: all[index + 1].slug, title: all[index + 1].title }
      : null,
  };
};
