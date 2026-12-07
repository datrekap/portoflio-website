import React, { useMemo, useRef, useState } from "react";
import Appear from "../Appear/Appear";
import { workProjects } from "../../data/workProjects";
import WorkCategoryFilter from "./WorkCategoryFilter";
import WorkProjectCard from "./WorkProjectCard";
import "./WorkProjectGrid.css";

const NO_EXCLUSIONS = [];
const NO_ORDER = [];
const APPEAR_STAGGER = 0.08;

function AppearingCard({ delay, project }) {
  const delayRef = useRef(delay);

  return (
    <Appear asChild delay={delayRef.current}>
      <WorkProjectCard project={project} />
    </Appear>
  );
}

const WorkProjectGrid = ({
  containerRef,
  showFilter = false,
  excludeIds = NO_EXCLUSIONS,
  orderIds = NO_ORDER,
  categories,
  filterPlacement = "bottom",
  appear = false,
}) => {
  const [category, setCategory] = useState("all");

  const filteredProjects = useMemo(() => {
    let visible = excludeIds.length
      ? workProjects.filter((project) => !excludeIds.includes(project.id))
      : workProjects;
    if (orderIds.length) {
      const rank = new Map(orderIds.map((id, index) => [id, index]));
      visible = [...visible].sort(
        (a, b) => (rank.get(a.id) ?? 999) - (rank.get(b.id) ?? 999),
      );
    }
    if (category === "all") return visible;
    return visible.filter((project) => {
      const ids = project.categories?.length
        ? project.categories
        : [project.category];
      return ids.includes(category);
    });
  }, [category, excludeIds, orderIds]);

  return (
    <div ref={containerRef} className="work-project-grid-wrap">
      {showFilter ? (
        appear ? (
          <Appear>
            <WorkCategoryFilter
              value={category}
              onChange={setCategory}
              categories={categories}
              placement={filterPlacement}
            />
          </Appear>
        ) : (
          <WorkCategoryFilter
            value={category}
            onChange={setCategory}
            categories={categories}
            placement={filterPlacement}
          />
        )
      ) : null}
      <div className="work-project-grid" aria-label="Work projects">
        {filteredProjects.map((project, index) =>
          appear ? (
            <AppearingCard
              key={project.id}
              delay={index * APPEAR_STAGGER}
              project={project}
            />
          ) : (
            <WorkProjectCard key={project.id} project={project} />
          ),
        )}
      </div>
    </div>
  );
};

export default WorkProjectGrid;
