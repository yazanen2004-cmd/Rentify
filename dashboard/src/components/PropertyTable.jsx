import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { MoreVertical, Edit2, Trash2, Eye, Building2 } from 'lucide-react';
import PropertyStatusBadge from './PropertyStatusBadge';

export default React.memo(function PropertyTable({ properties, searchTerm, statusFilter, onDelete }) {
  const navigate = useNavigate();
  const [openActionId, setOpenActionId] = useState(null);

  const filteredProperties = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return properties.filter(prop => {
      const matchesSearch = prop.title.toLowerCase().includes(term) ||
                            prop.location.toLowerCase().includes(term);
      const matchesStatus = statusFilter === 'All' || prop.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [properties, searchTerm, statusFilter]);

  return (
    <div className="bg-white dark:bg-[#161927] rounded-xl shadow-sm border border-slate-100 dark:border-zinc-700/60 overflow-hidden">
      <div className="overflow-x-auto min-h-[400px]">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50 dark:bg-zinc-800/50 border-b border-slate-100 dark:border-zinc-700">
            <tr>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Property details</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Location</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Owner</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Price / Night</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-center">Status</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-zinc-700 relative">
            {filteredProperties.length > 0 ? (
              filteredProperties.map((property) => (
                <tr key={property.id} className="hover:bg-slate-50 dark:hover:bg-zinc-800/50 transition-colors group">
                  
                  {/* Property Visual & Title */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <img 
                        src={property.image} 
                        alt={property.title} 
                        className="w-14 h-12 rounded-lg object-cover border border-slate-200 dark:border-zinc-600"
                      />
                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-rentify-600 transition-colors">{property.title}</p>
                        <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          <Building2 className="w-3 h-3" />
                          <span>{property.type}</span>
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Location */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 dark:text-slate-400 font-medium">
                    {property.location}
                  </td>

                  {/* Owner */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => property.ownerId && navigate(`/profile/${property.ownerId}`)}
                      className="flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-zinc-700/50 rounded-lg px-1.5 py-1 -mx-1.5 -my-1 transition-colors"
                    >
                       <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-[10px] font-bold">
                         {(property.owner || '?').split(' ').map(n=>n[0]).join('').slice(0, 2)}
                       </div>
                       <span className="text-sm font-medium text-slate-700 dark:text-zinc-100 hover:text-rentify-600 transition-colors">{property.owner}</span>
                    </button>
                  </td>

                  {/* Price */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      ${property.price}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <PropertyStatusBadge status={property.status} />
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="relative inline-block text-left">
                      <button 
                        onClick={() => setOpenActionId(openActionId === property.id ? null : property.id)}
                        className="p-2 hover:bg-slate-200 dark:hover:bg-zinc-700/50 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-zinc-100 transition-colors"
                      >
                        <MoreVertical className="w-5 h-5" />
                      </button>

                      {/* Dropdown */}
                      {openActionId === property.id && (
                        <div className="absolute right-0 top-10 w-40 bg-white dark:bg-[#161927] border border-slate-200 dark:border-zinc-700/60 rounded-xl shadow-lg z-10 py-1 overflow-hidden">
                          <button className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-zinc-100 hover:bg-slate-50 dark:hover:bg-zinc-700/50 flex items-center gap-2" onClick={() => { setOpenActionId(null); navigate(`/properties/${property.id}`); }}>
                            <Eye className="w-4 h-4 text-slate-400" /> View
                          </button>
                          <button className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-zinc-100 hover:bg-slate-50 dark:hover:bg-zinc-700/50 flex items-center gap-2" onClick={() => { setOpenActionId(null); navigate(`/properties/${property.id}/edit`); }}>
                            <Edit2 className="w-4 h-4 text-slate-400" /> Edit
                          </button>
                          <button
                            className="w-full text-left px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 flex items-center gap-2 border-t border-slate-100 dark:border-zinc-700"
                            onClick={() => {
                              setOpenActionId(null);
                              if (confirm(`Delete "${property.title}"? This cannot be undone.`)) {
                                onDelete?.(property.id);
                              }
                            }}
                          >
                            <Trash2 className="w-4 h-4 text-rose-500" /> Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </td>

                </tr>
              ))
            ) : (
               <tr>
                <td colSpan="6" className="px-6 py-12 text-center text-slate-500 dark:text-slate-400 text-sm">
                  No properties found matching your criteria.
                </td>
               </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
});
