import React, { useState, useMemo } from 'react';
import { MoreVertical, Edit2, Trash2, Eye, Building2 } from 'lucide-react';
import PropertyStatusBadge from './PropertyStatusBadge';

export default React.memo(function PropertyTable({ properties, searchTerm, statusFilter }) {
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
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="overflow-x-auto min-h-[400px]">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Property details</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Location</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Owner</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Price / Night</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Status</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 relative">
            {filteredProperties.length > 0 ? (
              filteredProperties.map((property) => (
                <tr key={property.id} className="hover:bg-slate-50 transition-colors group">
                  
                  {/* Property Visual & Title */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <img 
                        src={property.image} 
                        alt={property.title} 
                        className="w-14 h-12 rounded-lg object-cover border border-slate-200"
                      />
                      <div>
                        <p className="text-sm font-bold text-slate-900 group-hover:text-rentify-600 transition-colors">{property.title}</p>
                        <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                          <Building2 className="w-3 h-3" />
                          <span>{property.type}</span>
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Location */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 font-medium">
                    {property.location}
                  </td>

                  {/* Owner */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                       <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-[10px] font-bold">
                         {property.owner.split(' ').map(n=>n[0]).join('')}
                       </div>
                       <span className="text-sm font-medium text-slate-700">{property.owner}</span>
                    </div>
                  </td>

                  {/* Price */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-bold text-slate-900">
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
                        className="p-2 hover:bg-slate-200 rounded-md text-slate-400 hover:text-slate-700 transition-colors"
                      >
                        <MoreVertical className="w-5 h-5" />
                      </button>

                      {/* Dropdown */}
                      {openActionId === property.id && (
                        <div className="absolute right-0 top-10 w-40 bg-white border border-slate-200 rounded-xl shadow-lg z-10 py-1 overflow-hidden">
                          <button className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2" onClick={() => setOpenActionId(null)}>
                            <Eye className="w-4 h-4 text-slate-400" /> View
                          </button>
                          <button className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2" onClick={() => setOpenActionId(null)}>
                            <Edit2 className="w-4 h-4 text-slate-400" /> Edit
                          </button>
                          <button className="w-full text-left px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 flex items-center gap-2 border-t border-slate-100" onClick={() => setOpenActionId(null)}>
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
                <td colSpan="6" className="px-6 py-12 text-center text-slate-500 text-sm">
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
