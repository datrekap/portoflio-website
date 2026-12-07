import React, { useEffect, useRef, useState } from "react";
import { WORK_CATEGORIES } from "../../data/workProjects";
import "./WorkCategoryFilter.css";

const WorkCategoryFilter = ({
  value,
  onChange,
  categories = WORK_CATEGORIES,
  placement = "bottom",
}) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  const selected =
    categories.find((category) => category.id === value) ?? categories[0];

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  if (placement === "side") {
    return (
      <div
        ref={rootRef}
        className={`work-category-filter work-category-filter--inline filter-pills-container${
          open ? " is-open" : ""
        }`}
      >
        <button
          type="button"
          className="work-category-filter__trigger"
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => setOpen((current) => !current)}
        >
          <span className="work-category-filter__label-group">
            <img
              src="/work/icons/filter-grid.svg"
              alt=""
              className="work-category-filter__icon"
              width={13}
              height={12}
            />
            <span className="work-category-filter__label">Category</span>
            <img
              src="/work/icons/filter-slash.svg"
              alt=""
              className="work-category-filter__slash"
              width={7}
              height={12}
            />
            <span className="work-category-filter__value">{selected.label}</span>
          </span>
          <img
            src="/work/icons/filter-chevron.svg"
            alt=""
            className={`work-category-filter__chevron${open ? " is-open" : ""}`}
            width={12}
            height={6}
          />
        </button>
        <div className="work-category-filter__options-clip">
          <div
            className="work-category-filter__options"
            role="listbox"
            aria-label="Category"
            aria-hidden={!open}
          >
            {categories.map((category, index) => (
              <button
                key={category.id}
                type="button"
                role="option"
                aria-selected={value === category.id}
                tabIndex={open ? 0 : -1}
                className={`work-category-filter__option${
                  value === category.id ? " is-active" : ""
                }`}
                style={{ transitionDelay: open ? `${index * 0.045}s` : "0s" }}
                onClick={() => {
                  onChange(category.id);
                  setOpen(false);
                }}
              >
                {category.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      className="work-category-filter filter-pills-container"
    >
      <button
        type="button"
        className="work-category-filter__trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <span className="work-category-filter__label-group">
          <img
            src="/work/icons/filter-grid.svg"
            alt=""
            className="work-category-filter__icon"
            width={13}
            height={12}
          />
          <span className="work-category-filter__label">Category</span>
          <img
            src="/work/icons/filter-slash.svg"
            alt=""
            className="work-category-filter__slash"
            width={7}
            height={12}
          />
          <span className="work-category-filter__value">{selected.label}</span>
        </span>
        <img
          src="/work/icons/filter-chevron.svg"
          alt=""
          className={`work-category-filter__chevron${open ? " is-open" : ""}`}
          width={12}
          height={6}
        />
      </button>

      {open ? (
        <ul className="work-category-filter__menu" role="listbox">
          {categories.map((category) => (
            <li key={category.id} role="option" aria-selected={value === category.id}>
              <button
                type="button"
                className={`work-category-filter__option${
                  value === category.id ? " is-active" : ""
                }`}
                onClick={() => {
                  onChange(category.id);
                  setOpen(false);
                }}
              >
                {category.label}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
};

export default WorkCategoryFilter;
