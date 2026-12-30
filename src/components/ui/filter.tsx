"use client";

import { useState } from "react";
import { X } from "lucide-react";

type FilterOption = {
  value: string;
  label: string;
};

type FilterGroup = {
  id: string;
  label: string;
  type: "select" | "multiselect" | "range";
  options?: FilterOption[];
  min?: number;
  max?: number;
};

type FilterValue = string | string[];
type FilterState = Record<string, FilterValue>;

type Props = {
  groups: FilterGroup[];
  onFilterChange: (filters: FilterState) => void;
  className?: string;
};

export function Filter({ groups, onFilterChange, className = "" }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>({});
  const [activeFilters, setActiveFilters] = useState<string[]>([]);

  const handleFilterChange = (groupId: string, value: FilterValue) => {
    const newFilters = { ...filters, [groupId]: value };
    setFilters(newFilters);
    onFilterChange(newFilters);

    if (value && value !== "" && (!Array.isArray(value) || value.length > 0)) {
      setActiveFilters((active) => active.includes(groupId) ? active : [...active, groupId]);
    } else {
      setActiveFilters((active) => active.filter((id) => id !== groupId));
    }
  };

  const clearFilter = (groupId: string) => {
    const newFilters = { ...filters };
    delete newFilters[groupId];
    setFilters(newFilters);
    setActiveFilters((active) => active.filter((id) => id !== groupId));
    onFilterChange(newFilters);
  };

  const clearAll = () => {
    setFilters({});
    setActiveFilters([]);
    onFilterChange({});
  };

  return (
    <div className={className}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50"
      >
        Filters
        {activeFilters.length > 0 && (
          <span className="bg-[#1EA0EB] text-white text-xs px-2 py-0.5 rounded-full">
            {activeFilters.length}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="mt-4 p-4 bg-white border border-gray-200 rounded-lg shadow-lg">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold">Filters</h3>
            {activeFilters.length > 0 && (
              <button onClick={clearAll} className="text-sm text-[#1EA0EB] hover:underline">
                Clear all
              </button>
            )}
          </div>

          <div className="space-y-4">
            {groups.map((group) => {
              const selectedValue = filters[group.id];
              const selectedValues = Array.isArray(selectedValue) ? selectedValue : [];
              return (
              <div key={group.id}>
                <label className="block text-sm font-medium text-gray-700 mb-2">{group.label}</label>
                {group.type === "select" && (
                  <select
                    value={typeof selectedValue === "string" ? selectedValue : ""}
                    onChange={(e) => handleFilterChange(group.id, e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  >
                    <option value="">All</option>
                    {group.options?.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                )}
                {group.type === "multiselect" && (
                  <div className="space-y-2">
                    {group.options?.map((option) => (
                      <label key={option.value} className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={selectedValues.includes(option.value)}
                          onChange={(e) => {
                            const updated = e.target.checked
                              ? [...selectedValues, option.value]
                              : selectedValues.filter((value) => value !== option.value);
                            handleFilterChange(group.id, updated);
                          }}
                          className="rounded border-gray-300 text-[#1EA0EB] focus:ring-[#1EA0EB]"
                        />
                        <span className="text-sm">{option.label}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
              );
            })}
          </div>
        </div>
      )}

      {activeFilters.length > 0 && !isOpen && (
        <div className="mt-3 flex flex-wrap gap-2">
          {activeFilters.map((groupId) => {
            const group = groups.find((g) => g.id === groupId);
            return (
              <span
                key={groupId}
                className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 rounded-full text-sm"
              >
                {group?.label}
                <button
                  onClick={() => clearFilter(groupId)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
