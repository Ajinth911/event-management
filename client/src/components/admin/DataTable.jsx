import './DataTable.css';
import PropTypes from 'prop-types';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Skeleton from '../common/Skeleton';

export default function DataTable({
  columns = [],
  data = [],
  loading = false,
  emptyTitle = 'No records found',
  emptyDescription = 'Try adjusting your search or filter criteria.',
  pagination = null,
  onPageChange = null,
  rowKey = '_id',
}) {
  if (loading) {
    return (
      <div className="ev-table-card">
        <div className="ev-table-skeleton">
          {Array.from({ length: 5 }).map((_, idx) => (
            <Skeleton key={idx} height="44px" radius="8px" />
          ))}
        </div>
      </div>
    );
  }

  if (!data.length) {
    return (
      <div className="state-card">
        <p className="state-card-title">{emptyTitle}</p>
        <p className="state-card-desc">{emptyDescription}</p>
      </div>
    );
  }

  return (
    <div className="ev-table-card">
      <div className="ev-table-scroll">
        <table className="ev-table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key} style={col.width ? { width: col.width } : undefined}>
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, idx) => (
              <tr key={row[rowKey] || idx}>
                {columns.map((col) => (
                  <td key={col.key}>
                    {typeof col.render === 'function' ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pagination && pagination.totalPages > 1 && (
        <div className="ev-table-pagination">
          <span className="ev-table-pagination__info">
            Page <strong>{pagination.page}</strong> of <strong>{pagination.totalPages}</strong> (
            {pagination.total} total)
          </span>
          <div className="ev-table-pagination__btns">
            <button
              type="button"
              className="ev-table-pagination__btn"
              disabled={pagination.page <= 1}
              onClick={() => onPageChange?.(pagination.page - 1)}
              aria-label="Previous page"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              className="ev-table-pagination__btn"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => onPageChange?.(pagination.page + 1)}
              aria-label="Next page"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

DataTable.propTypes = {
  columns: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      render: PropTypes.func,
      width: PropTypes.string,
    })
  ).isRequired,
  data: PropTypes.array,
  loading: PropTypes.bool,
  emptyTitle: PropTypes.string,
  emptyDescription: PropTypes.string,
  pagination: PropTypes.object,
  onPageChange: PropTypes.func,
  rowKey: PropTypes.string,
};

