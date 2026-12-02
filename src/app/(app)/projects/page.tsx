import CreateProjectButton from "@/components/projects/CreateProjectButton";
import ProjectCard from "@/components/projects/ProjectCard";
import { getProjectsWithProgress } from "@/lib/projects";

export const metadata = { title: "Mes projets – Abricot" };

export default async function ProjectsPage() {
  const projects = await getProjectsWithProgress();

  return (
    <div className="mx-auto max-w-[1440px] px-6 py-12 lg:px-[137px]">
      <header className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-semibold">Mes projets</h1>
          <p className="mt-2">Gérez vos projets</p>
        </div>
        <CreateProjectButton />
      </header>

      {projects.length === 0 ? (
        <p>Vous n&apos;avez pas encore de projet.</p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <li key={project.id}>
              <ProjectCard project={project} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
