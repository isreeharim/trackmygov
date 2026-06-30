import { EditIcon, TrashIcon } from '../icons.jsx';
import EmptyState from '../EmptyState.jsx';

/**
 * Simple responsive admin table.
 * columns: [{ key, header, render?(row) }]
 * rows: array of records (must have _id)
 */
const DataTable = ({ columns, rows, onEdit, onDelete, emptyTitle = 'No records' }) => {
  if (!rows || rows.length === 0) {
    return <EmptyState title={emptyTitle} message="Use the “Add new” button to create one." />;
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50">
          <tr>
            {columns.map((c) => (
              <th key={c.key} className="px-4 py-3 text-left font-semibold text-slate-600">
                {c.header}
              </th>
            ))}
            <th className="px-4 py-3 text-right font-semibold text-slate-600">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row) => (
            <tr key={row._id} className="hover:bg-slate-50">
              {columns.map((c) => (
                <td key={c.key} className="px-4 py-3 text-slate-700">
                  {c.render ? c.render(row) : row[c.key]}
                </td>
              ))}
              <td className="px-4 py-3">
                <div className="flex justify-end gap-1">
                  <button
                    onClick={() => onEdit(row)}
                    className="rounded-lg p-2 text-slate-500 hover:bg-brand-50 hover:text-brand-600"
                    title="Edit"
                  >
                    <EditIcon width={16} height={16} />
                  </button>
                  <button
                    onClick={() => onDelete(row)}
                    className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                    title="Delete"
                  >
                    <TrashIcon width={16} height={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;
