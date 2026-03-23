import { useState } from "react";
import { Search } from "lucide-react";
import { FilterState } from "../types";
import { getPAsPorCooperativa, TODOS_PAS } from "./utils/cooperativaData";

type FilterBarProps = {
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  pageTitle: string;
  isCooperativaUser?: boolean;
  isPAUser?: boolean;
  paNome?: string;
};

export function FilterBar({
  filters,
  onFiltersChange,
  pageTitle,
  isCooperativaUser = false,
  isPAUser = false,
  paNome = "",
}: FilterBarProps) {
  // Estado local para os filtros temporários
  const [tempFilters, setTempFilters] =
    useState<FilterState>(filters);

  const handleTempFilterChange = (
    key: keyof FilterState,
    value: string,
  ) => {
    // Se mudou a cooperativa, reset o PA
    if (key === 'cooperativa') {
      setTempFilters({ ...tempFilters, [key]: value, pa: 'todos' });
    } else {
      setTempFilters({ ...tempFilters, [key]: value });
    }
  };

  const handleApplyFilters = () => {
    onFiltersChange(tempFilters);
  };

  // Get PAs based on selected cooperativa
  const availablePAs = tempFilters.cooperativa && tempFilters.cooperativa !== 'todas'
    ? getPAsPorCooperativa(tempFilters.cooperativa)
    : TODOS_PAS;

  return (
    <div className="space-y-6">
      {/* Filtros */}
      <div className="py-4">
        <div className="flex items-center gap-4 flex-wrap">
          <select
            value={tempFilters.cooperativa}
            onChange={(e) =>
              handleTempFilterChange(
                "cooperativa",
                e.target.value,
              )
            }
            disabled={isCooperativaUser || isPAUser}
            className={`px-4 py-2.5 rounded-xl border border-[#E8EDF2] text-sm focus:outline-none focus:ring-2 focus:ring-[#428177] focus:border-transparent bg-white hover:border-[#428177] transition-colors ${
              (isCooperativaUser || isPAUser) ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {(isCooperativaUser || isPAUser) ? (
              <option value={tempFilters.cooperativa}>{tempFilters.cooperativa}</option>
            ) : (
              <>
                <option value="todas">Todas as Cooperativas</option>
                <option value="CoopCred">CoopCred</option>
                <option value="CredAgro">CredAgro</option>
                <option value="CoopTech">CoopTech</option>
                <option value="RegCred">
                  RegCred
                </option>
                <option value="CoopAma">CoopAma</option>
                <option value="CrediVerde">CrediVerde</option>
              </>
            )}
          </select>

          <select
            value={tempFilters.pa}
            onChange={(e) =>
              handleTempFilterChange("pa", e.target.value)
            }
            disabled={isPAUser}
            className={`px-4 py-2.5 rounded-xl border border-[#E8EDF2] text-sm focus:outline-none focus:ring-2 focus:ring-[#428177] focus:border-transparent bg-white hover:border-[#428177] transition-colors ${
              isPAUser ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {isPAUser ? (
              <option value={tempFilters.pa}>{tempFilters.pa}</option>
            ) : (
              <>
                <option value="todos">Todos os PAs</option>
                {availablePAs.map(pa => (
                  <option key={pa} value={pa}>{pa}</option>
                ))}
              </>
            )}
          </select>

          <div className="flex items-center gap-2">
            <input
              type="date"
              value={tempFilters.dataInicio}
              onChange={(e) =>
                handleTempFilterChange(
                  "dataInicio",
                  e.target.value,
                )
              }
              className="px-4 py-2.5 rounded-xl border border-[#E8EDF2] text-sm focus:outline-none focus:ring-2 focus:ring-[#428177] focus:border-transparent bg-white hover:border-[#428177] transition-colors"
            />
            <span className="text-gray-500 text-sm">até</span>
            <input
              type="date"
              value={tempFilters.dataFim}
              onChange={(e) =>
                handleTempFilterChange(
                  "dataFim",
                  e.target.value,
                )
              }
              className="px-4 py-2.5 rounded-xl border border-[#E8EDF2] text-sm focus:outline-none focus:ring-2 focus:ring-[#428177] focus:border-transparent bg-white hover:border-[#428177] transition-colors"
            />
          </div>

          <select
            value={tempFilters.tipoProduto}
            onChange={(e) =>
              handleTempFilterChange(
                "tipoProduto",
                e.target.value,
              )
            }
            className="px-4 py-2.5 rounded-xl border border-[#E8EDF2] text-sm focus:outline-none focus:ring-2 focus:ring-[#428177] focus:border-transparent bg-white hover:border-[#428177] transition-colors"
          >
            <option value="todos">Todos os Produtos</option>
            <option value="essencial">Essencial</option>
            <option value="gold">Gold</option>
            <option value="platinum">Platinum</option>
            <option value="black">Black</option>
          </select>

          <button
            onClick={handleApplyFilters}
            className="px-8 py-3 bg-[#428177] text-white rounded-xl hover:bg-[#00796B] transition-colors flex items-center gap-2 text-sm"
          >
            <Search className="w-4 h-4" />
            Aplicar Filtros
          </button>
        </div>
      </div>
    </div>
  );
}