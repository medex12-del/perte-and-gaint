import { useMemo, useState } from 'react';
import { calculatePERTMetrics } from '../algorithms/pertCalculations.js';
import './ResultsTable.css';

/**
 * ResultsTable component - displays PERT metrics in tabular format
 * @param {Object} props
 * @param {Object} props.state - Graph state
 */
function ResultsTable({ state }) {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  
  const metrics = useMemo(() => {
    return calculatePERTMetrics(state);
  }, [state]);
  
  const sortedMetrics = useMemo(() => {
    if (!sortConfig.key) return metrics;
    
    return [...metrics].sort((a, b) => {
      const aVal = a[sortConfig.key];
      const bVal = b[sortConfig.key];
      
      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [metrics, sortConfig]);
  
  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  };
  
  const getSortIndicator = (key) => {
    if (sortConfig.key !== key) return '⇅';
    return sortConfig.direction === 'asc' ? '↑' : '↓';
  };
  
  if (metrics.length === 0) {
    return (
      <div className="results-table-container">
        <h3 className="results-table-title">PERT Metrics</h3>
        <div className="results-table-empty">
          No nodes to display. Add nodes to see metrics.
        </div>
      </div>
    );
  }
  
  return (
    <div className="results-table-container">
      <h3 className="results-table-title">PERT Metrics</h3>
      <div className="results-table-wrapper">
        <table className="results-table">
          <thead>
            <tr>
              <th onClick={() => handleSort('nodeId')}>
                Node {getSortIndicator('nodeId')}
              </th>
              <th onClick={() => handleSort('es')}>
                ES {getSortIndicator('es')}
              </th>
              <th onClick={() => handleSort('ef')}>
                EF {getSortIndicator('ef')}
              </th>
              <th onClick={() => handleSort('ls')}>
                LS {getSortIndicator('ls')}
              </th>
              <th onClick={() => handleSort('lf')}>
                LF {getSortIndicator('lf')}
              </th>
              <th onClick={() => handleSort('slack')}>
                Slack {getSortIndicator('slack')}
              </th>
              <th>Critical</th>
            </tr>
          </thead>
          <tbody>
            {sortedMetrics.map(metric => {
              const node = state.nodes.get(metric.nodeId);
              return (
                <tr
                  key={metric.nodeId}
                  className={metric.isCritical ? 'critical-row' : ''}
                >
                  <td className="node-label-cell">
                    {node?.label || 'Unknown'}
                  </td>
                <td>{metric.es.toFixed(2)}</td>
                <td>{metric.ef.toFixed(2)}</td>
                <td>{metric.ls.toFixed(2)}</td>
                <td>{metric.lf.toFixed(2)}</td>
                <td className={metric.slack === 0 ? 'zero-slack' : ''}>
                  {metric.slack.toFixed(2)}
                </td>
                <td className="critical-cell">
                  {metric.isCritical ? '✓' : ''}
                </td>
              </tr>
            );
            })}
          </tbody>
        </table>
      </div>
      <div className="results-table-summary">
        <span>Total Nodes: {metrics.length}</span>
        <span>Critical Path Nodes: {metrics.filter(m => m.isCritical).length}</span>
        {state.endNodeId && (
          <span>
            Project Duration: {
              metrics.find(m => m.nodeId === state.endNodeId)?.ef.toFixed(2) || 'N/A'
            }
          </span>
        )}
      </div>
    </div>
  );
}

export default ResultsTable;
