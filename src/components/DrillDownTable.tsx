import { useState } from 'react';
import { SearchNormal1, DocumentDownload, Filter, Setting4 } from 'iconsax-react';

type Column = {
  key: string;
  label: string;
  sortable?: boolean;
  filterable?: boolean;
};

type DrillDownTableProps = {
  title: string;
  columns: Column[];
  data: any[];
  onExport?: () => void;
  isCooperativaUser?: boolean;
};

export function DrillDownTable({ title, columns, data, onExport, isCooperativaUser }: DrillDownTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortColumn, setSortColumn] = useState<string>('');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilters, setShowFilters] = useState(true);
  const [columnFilters, setColumnFilters] = useState<{ [key: string]: string }>({});
  const itemsPerPage = 10;

  // Filtrar dados por busca global
  const searchFilteredData = data.filter(item => {
    const searchString = Object.values(item).join(' ').toLowerCase();
    return searchString.includes(searchTerm.toLowerCase());
  });

  // Filtrar dados por filtros de coluna
  const filteredData = searchFilteredData.filter(item => {
    return Object.entries(columnFilters).every(([key, value]) => {
      if (!value) return true;
      const itemValue = String(item[key]).toLowerCase();
      return itemValue.includes(value.toLowerCase());
    });
  });

  // Ordenar dados
  const sortedData = [...filteredData].sort((a, b) => {
    if (!sortColumn) return 0;
    
    const aVal = a[sortColumn];
    const bVal = b[sortColumn];
    
    if (typeof aVal === 'string') {
      return sortDirection === 'asc' 
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal);
    }
    
    return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
  });

  // Paginar dados
  const totalPages = Math.ceil(sortedData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedData = sortedData.slice(startIndex, startIndex + itemsPerPage);

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const handleColumnFilter = (key: string, value: string) => {
    setColumnFilters(prev => ({
      ...prev,
      [key]: value
    }));
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setColumnFilters({});
    setSearchTerm('');
    setCurrentPage(1);
  };

  const activeFiltersCount = Object.values(columnFilters).filter(v => v).length;

  return (
    <div className="space-y-4 w-full">
      {/* Header e Filtros - Fora do Card */}
      <div className="w-full">
        <h3 className="text-gray-900 font-bold mb-4">{title}</h3>
        
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-colors ${
                showFilters ? 'bg-[#428177] text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Setting4 className="w-4 h-4" />
              <span className="text-sm">Filtros</span>
              {activeFiltersCount > 0 && (
                <span className="ml-1 px-2 py-0.5 bg-white/20 rounded-full text-xs">
                  {activeFiltersCount}
                </span>
              )}
            </button>
            {activeFiltersCount > 0 && (
              <button
                onClick={clearFilters}
                className="text-sm text-[#428177] hover:text-[#00BCD4] transition-colors"
              >
                Limpar filtros
              </button>
            )}
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <div className="text-sm text-gray-600">
              {filteredData.length} registro{filteredData.length !== 1 ? 's' : ''}
            </div>
            {onExport && (
              <button
                onClick={onExport}
                className="flex items-center gap-2 px-4 py-2 bg-[#428177] text-white rounded-xl hover:bg-[#00BCD4] transition-colors"
              >
                <DocumentDownload className="w-4 h-4" />
                <span className="text-sm">Exportar</span>
              </button>
            )}
          </div>
        </div>

        {/* Bloco de Filtros Agrupados */}
        <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 w-full">
          {/* Filtros por Coluna */}
          {showFilters && (
            <div>
              <div className="text-xs text-gray-600 mb-3 flex items-center gap-2">
                <Filter className="w-4 h-4" />
                Filtrar por coluna específica
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
                {/* Cooperado */}
                {columns.find(col => col.key === 'cooperado') && (
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Cooperado</label>
                    <input
                      type="text"
                      placeholder="Filtrar cooperado..."
                      value={columnFilters['cooperado'] || ''}
                      onChange={(e) => handleColumnFilter('cooperado', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#428177] focus:border-transparent bg-white"
                    />
                  </div>
                )}
                
                {/* PA */}
                {columns.find(col => col.key === 'pa') && (
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">PA</label>
                    <input
                      type="text"
                      placeholder="Filtrar PA..."
                      value={columnFilters['pa'] || ''}
                      onChange={(e) => handleColumnFilter('pa', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#428177] focus:border-transparent bg-white"
                    />
                  </div>
                )}
                
                {/* CPF */}
                <div>
                  <label className="block text-xs text-gray-600 mb-1">CPF</label>
                  <input
                    type="text"
                    placeholder="Filtrar CPF..."
                    value={columnFilters['cpf'] || ''}
                    onChange={(e) => handleColumnFilter('cpf', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#428177] focus:border-transparent bg-white"
                  />
                </div>
                
                {/* Mês de Referência */}
                {columns.find(col => col.key === 'mesReferencia') && (
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Mês de Referência</label>
                    <input
                      type="text"
                      placeholder="Filtrar mês..."
                      value={columnFilters['mesReferencia'] || ''}
                      onChange={(e) => handleColumnFilter('mesReferencia', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#428177] focus:border-transparent bg-white"
                    />
                  </div>
                )}
                
                {/* Tipo */}
                {columns.find(col => col.key === 'tipoCartao') && (
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Tipo</label>
                    <input
                      type="text"
                      placeholder="Filtrar tipo..."
                      value={columnFilters['tipoCartao'] || ''}
                      onChange={(e) => handleColumnFilter('tipoCartao', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#428177] focus:border-transparent bg-white"
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Card com Tabela - Scroll Contido */}
      <div className="bg-white rounded-2xl border border-[#E8EDF2] shadow-sm w-full">
        {/* Tabela com Scroll Horizontal - Limitado ao Card */}
        <div className="overflow-x-auto max-w-full">
          <table className="w-full min-w-max">
            <thead className="bg-gray-50">
              <tr>
                {columns.map((column) => (
                  <th
                    key={column.key}
                    onClick={() => column.sortable !== false && handleSort(column.key)}
                    className={`px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider ${
                      column.sortable !== false ? 'cursor-pointer hover:bg-gray-100' : ''
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {column.label}
                      {sortColumn === column.key && (
                        <span className="text-[#428177]">
                          {sortDirection === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {paginatedData.length > 0 ? (
                paginatedData.map((row, index) => (
                  <tr key={index} className="hover:bg-gray-50 transition-colors">
                    {columns.map((column) => (
                      <td key={column.key} className="px-6 py-4 text-sm">
                        {column.key === 'cooperado' ? (
                          <div>
                            <div className="text-gray-900">{row.cooperado}</div>
                            <div className="text-xs text-gray-500">{row.cpf}</div>
                          </div>
                        ) : column.key === 'pa' ? (
                          <div>
                            <div className="text-gray-900">{row.pa}</div>
                            <div className="text-xs text-gray-500">{row.conta}</div>
                          </div>
                        ) : (
                          <div className="text-gray-900">{row[column.key]}</div>
                        )}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={columns.length} className="px-6 py-8 text-center text-gray-500">
                    Nenhum registro encontrado
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Paginação */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-[#E8EDF2] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-sm text-gray-600">
              Página {currentPage} de {totalPages}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 border border-gray-200 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
              >
                Anterior
              </button>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-4 py-2 border border-gray-200 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
              >
                Próxima
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}