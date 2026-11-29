/**
 * Creates a standardized STT (row index) column configuration for DataTable.
 *
 * @param {number} currentPage - 1-based current page number
 * @param {number} itemsPerPage - Number of items displayed per page
 * @returns {object} Column definition object for DataTable
 */
export function createIndexColumn(currentPage = 1, itemsPerPage = 10) {
  return {
    header: "STT",
    accessor: (_row, idx) => (currentPage - 1) * itemsPerPage + idx + 1,
    align: "center",
    headerAlign: "center",
    className: "w-12 text-slate-400 font-medium text-center",
  };
}
