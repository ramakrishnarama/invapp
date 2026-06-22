import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
} from 'react-native';

export interface Column<T> {
  key: keyof T | string;
  header: string;
  width?: number;
  minWidth?: number;
  render?: (item: T) => React.ReactNode;
  searchable?: boolean;
  align?: 'left' | 'center' | 'right';
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  keyExtractor: (item: T) => string;
  emptyMessage?: string;
  defaultPageSize?: number;
  rowStyle?: (item: T) => any;
}

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

// ── Mobile card list (shown on native only) ────────────────────────────────

function MobileList<T>({
  data,
  columns,
  keyExtractor,
  emptyMessage,
}: {
  data: T[];
  columns: Column<T>[];
  keyExtractor: (item: T) => string;
  emptyMessage: string;
}) {
  const [search, setSearch] = useState('');
  const [displayCount, setDisplayCount] = useState(10);

  const filtered = useMemo(() => {
    if (!search.trim()) return data;
    const q = search.toLowerCase();
    return data.filter((item) =>
      columns
        .filter((c) => c.searchable !== false)
        .some((c) => {
          const val = (item as any)[c.key];
          return val != null && String(val).toLowerCase().includes(q);
        })
    );
  }, [data, search, columns]);

  const displayed = filtered.slice(0, displayCount);

  const actionCols = columns.filter(
    (c) =>
      String(c.key) === 'actions' ||
      c.header.toLowerCase() === 'actions' ||
      c.header.toLowerCase() === 'action'
  );
  const dataCols = columns.filter((c) => !actionCols.includes(c));

  const handleSearch = (text: string) => {
    setSearch(text);
    setDisplayCount(10);
  };

  const loadMore = () => {
    if (displayCount < filtered.length) setDisplayCount((p) => p + 10);
  };

  return (
    <View>
      {/* Search bar */}
      <View style={ms.searchBar}>
        <Text style={ms.searchIcon}>🔍</Text>
        <TextInput
          style={ms.searchInput}
          placeholder="Search..."
          placeholderTextColor="#9ca3af"
          value={search}
          onChangeText={handleSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => handleSearch('')} style={ms.clearBtn}>
            <Text style={ms.clearBtnText}>✕</Text>
          </TouchableOpacity>
        )}
        <View style={ms.countBadge}>
          <Text style={ms.countText}>{filtered.length}</Text>
          <Text style={ms.countLabel}> records</Text>
        </View>
      </View>

      {/* Cards */}
      {filtered.length === 0 ? (
        <View style={ms.emptyState}>
          <Text style={ms.emptyText}>{emptyMessage}</Text>
        </View>
      ) : (
        displayed.map((item) => (
          <View key={keyExtractor(item)} style={ms.card}>
            {/* Primary (first) column — rendered as card heading */}
            {dataCols.slice(0, 1).map((col) => (
              <View key={String(col.key)} style={ms.primaryRow}>
                <Text style={ms.primaryLabel}>{col.header}</Text>
                {col.render ? (
                  <View>{col.render(item)}</View>
                ) : (
                  <Text style={ms.primaryValue} numberOfLines={2}>
                    {String((item as any)[col.key] ?? '—')}
                  </Text>
                )}
              </View>
            ))}

            <View style={ms.divider} />

            {/* Remaining data columns as label–value pairs */}
            {dataCols.slice(1).map((col) => (
              <View key={String(col.key)} style={ms.fieldRow}>
                <Text style={ms.fieldLabel}>{col.header}</Text>
                {col.render ? (
                  <View style={ms.fieldValue}>{col.render(item)}</View>
                ) : (
                  <Text style={ms.fieldValueText} numberOfLines={2}>
                    {String((item as any)[col.key] ?? '—')}
                  </Text>
                )}
              </View>
            ))}

            {/* Action columns full-width at card bottom */}
            {actionCols.length > 0 && (
              <View style={ms.actionsRow}>
                {actionCols.map((col) => (
                  <View key={String(col.key)} style={{ flex: 1 }}>
                    {col.render ? col.render(item) : null}
                  </View>
                ))}
              </View>
            )}
          </View>
        ))
      )}

      {/* Footer */}
      {filtered.length > 0 && (
        <View style={ms.footer}>
          {displayCount < filtered.length ? (
            <TouchableOpacity style={ms.loadMoreBtn} onPress={loadMore} activeOpacity={0.8}>
              <Text style={ms.loadMoreText}>
                Load more ({filtered.length - displayCount} remaining)
              </Text>
            </TouchableOpacity>
          ) : (
            <Text style={ms.footerAllText}>
              All {filtered.length} item{filtered.length !== 1 ? 's' : ''} shown
            </Text>
          )}
        </View>
      )}
    </View>
  );
}

// ── Main DataTable ─────────────────────────────────────────────────────────

export function DataTable<T>({
  data,
  columns,
  keyExtractor,
  emptyMessage = 'No records found.',
  defaultPageSize = 10,
  rowStyle,
}: DataTableProps<T>) {
  // Mobile: render card list
  if (Platform.OS !== 'web') {
    return (
      <MobileList
        data={data}
        columns={columns}
        keyExtractor={keyExtractor}
        emptyMessage={emptyMessage}
      />
    );
  }

  // Web: existing paginated table
  return <WebTable data={data} columns={columns} keyExtractor={keyExtractor} emptyMessage={emptyMessage} defaultPageSize={defaultPageSize} rowStyle={rowStyle} />;
}

function WebTable<T>({
  data,
  columns,
  keyExtractor,
  emptyMessage,
  defaultPageSize,
  rowStyle,
}: DataTableProps<T>) {
  const [search, setSearch] = useState('');
  const [pageSize, setPageSize] = useState(defaultPageSize ?? 10);
  const [page, setPage] = useState(1);
  const [showSizeMenu, setShowSizeMenu] = useState(false);

  const filtered = useMemo(() => {
    if (!search.trim()) return data;
    const q = search.toLowerCase();
    return data.filter((item) =>
      columns
        .filter((c) => c.searchable !== false)
        .some((c) => {
          const val = (item as any)[c.key];
          return val != null && String(val).toLowerCase().includes(q);
        })
    );
  }, [data, search, columns]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const pageData = filtered.slice(startIdx, startIdx + pageSize);

  const goTo = (p: number) => setPage(Math.max(1, Math.min(p, totalPages)));

  const handleSearchChange = (text: string) => {
    setSearch(text);
    setPage(1);
  };

  const handleSizeChange = (size: number) => {
    setPageSize(size);
    setPage(1);
    setShowSizeMenu(false);
  };

  const renderPageNumbers = () => {
    const pages: number[] = [];
    const maxButtons = 5;
    let start = Math.max(1, safePage - 2);
    let end = Math.min(totalPages, start + maxButtons - 1);
    if (end - start < maxButtons - 1) start = Math.max(1, end - maxButtons + 1);
    for (let i = start; i <= end; i++) pages.push(i);

    return pages.map((p) => (
      <TouchableOpacity
        key={p}
        style={[styles.pageBtn, p === safePage && styles.pageBtnActive]}
        onPress={() => goTo(p)}
      >
        <Text style={[styles.pageBtnText, p === safePage && styles.pageBtnTextActive]}>{p}</Text>
      </TouchableOpacity>
    ));
  };

  const rangeStart = filtered.length === 0 ? 0 : startIdx + 1;
  const rangeEnd = Math.min(startIdx + pageSize, filtered.length);

  return (
    <View style={styles.container}>
      {/* Toolbar */}
      <View style={styles.toolbar}>
        <View style={styles.sizeRow}>
          <Text style={styles.toolbarLabel}>Show</Text>
          <TouchableOpacity
            style={styles.sizeDropdown}
            onPress={() => setShowSizeMenu(!showSizeMenu)}
            activeOpacity={0.8}
          >
            <Text style={styles.sizeDropdownText}>{pageSize}</Text>
            <Text style={styles.sizeDropdownCaret}>▾</Text>
          </TouchableOpacity>
          <Text style={styles.toolbarLabel}>entries</Text>
          {showSizeMenu && (
            <View style={styles.sizeMenu}>
              {PAGE_SIZE_OPTIONS.map((s) => (
                <TouchableOpacity
                  key={s}
                  style={[styles.sizeMenuItem, s === pageSize && styles.sizeMenuItemActive]}
                  onPress={() => handleSizeChange(s)}
                >
                  <Text style={[styles.sizeMenuItemText, s === pageSize && styles.sizeMenuItemTextActive]}>
                    {s}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        <View style={styles.searchRow}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search..."
            placeholderTextColor="#9ca3af"
            value={search}
            onChangeText={handleSearchChange}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => handleSearchChange('')} style={styles.clearBtn}>
              <Text style={styles.clearBtnText}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.recordPill}>
          <Text style={styles.recordPillValue}>{filtered.length}</Text>
          <Text style={styles.recordPillLabel}> records</Text>
        </View>
      </View>

      {/* Table */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator
        contentContainerStyle={{ minWidth: '100%' }}
      >
        <View style={{ minWidth: '100%' }}>
          <View style={styles.headerRow}>
            {columns.map((col) => (
              <View
                key={String(col.key)}
                style={[
                  styles.headerCell,
                  col.width
                    ? { width: col.width }
                    : col.minWidth
                    ? { minWidth: col.minWidth, flex: 1 }
                    : { flex: 1, minWidth: 100 },
                  { alignItems: col.align === 'center' ? 'center' : col.align === 'right' ? 'flex-end' : 'flex-start' },
                ]}
              >
                <Text style={[styles.headerText, { textAlign: col.align || 'left' }]}>{col.header}</Text>
              </View>
            ))}
          </View>

          {pageData.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>{emptyMessage}</Text>
            </View>
          ) : (
            pageData.map((item, rowIdx) => (
              <View
                key={keyExtractor(item)}
                style={[
                  styles.dataRow,
                  rowIdx % 2 === 1 && styles.dataRowAlt,
                  rowStyle ? rowStyle(item) : {},
                ]}
              >
                {columns.map((col) => (
                  <View
                    key={String(col.key)}
                    style={[
                      styles.dataCell,
                      col.width
                        ? { width: col.width }
                        : col.minWidth
                        ? { minWidth: col.minWidth, flex: 1 }
                        : { flex: 1, minWidth: 100 },
                      { alignItems: col.align === 'center' ? 'center' : col.align === 'right' ? 'flex-end' : 'flex-start' },
                    ]}
                  >
                    {col.render ? (
                      col.render(item)
                    ) : (
                      <Text style={[styles.dataCellText, { textAlign: col.align || 'left' }]} numberOfLines={2}>
                        {String((item as any)[col.key] ?? '—')}
                      </Text>
                    )}
                  </View>
                ))}
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerInfo}>
          {filtered.length === 0
            ? 'No entries'
            : `Showing ${rangeStart}–${rangeEnd} of ${filtered.length} entries${
                data.length !== filtered.length ? ` (filtered from ${data.length} total)` : ''
              }`}
        </Text>
        <View style={styles.pagination}>
          <TouchableOpacity
            style={[styles.pageBtn, safePage === 1 && styles.pageBtnDisabled]}
            onPress={() => goTo(safePage - 1)}
            disabled={safePage === 1}
          >
            <Text style={styles.pageBtnText}>‹ Prev</Text>
          </TouchableOpacity>
          {renderPageNumbers()}
          <TouchableOpacity
            style={[styles.pageBtn, safePage === totalPages && styles.pageBtnDisabled]}
            onPress={() => goTo(safePage + 1)}
            disabled={safePage === totalPages}
          >
            <Text style={styles.pageBtnText}>Next ›</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

// ── Mobile styles ──────────────────────────────────────────────────────────

const ms = StyleSheet.create({
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#ede9fe',
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 10,
    gap: 8,
  },
  searchIcon: { fontSize: 14, opacity: 0.5 },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#2e1065',
    fontWeight: '500',
  },
  clearBtn: {
    padding: 4,
    backgroundColor: '#ede9fe',
    borderRadius: 8,
  },
  clearBtnText: { fontSize: 10, color: '#6b7280', fontWeight: 'bold' },
  countBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f3ff',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#c4b5fd',
  },
  countText: { fontSize: 12, color: '#7c3aed', fontWeight: '800' },
  countLabel: { fontSize: 11, color: '#6b7280', fontWeight: '600' },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#ede9fe',
    marginBottom: 10,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#7c3aed',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
  },
  primaryRow: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
    backgroundColor: '#faf5ff',
  },
  primaryLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#7c3aed',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 3,
  },
  primaryValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2e1065',
  },
  divider: { height: 1, backgroundColor: '#ede9fe' },
  fieldRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f3ff',
  },
  fieldLabel: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '600',
    flex: 1,
    marginRight: 8,
  },
  fieldValue: {
    flex: 1.2,
    alignItems: 'flex-end',
  },
  fieldValueText: {
    fontSize: 13,
    color: '#2e1065',
    fontWeight: '600',
    textAlign: 'right',
    flex: 1.2,
  },
  actionsRow: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
    backgroundColor: '#faf5ff',
    borderTopWidth: 1,
    borderTopColor: '#ede9fe',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 14,
    color: '#9ca3af',
    fontWeight: '600',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  loadMoreBtn: {
    backgroundColor: '#7c3aed',
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 12,
    elevation: 2,
  },
  loadMoreText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  footerAllText: {
    fontSize: 12,
    color: '#9ca3af',
    fontWeight: '600',
  },
});

// ── Web table styles ────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#ede9fe',
    overflow: 'visible',
    boxShadow: '0 14px 34px rgba(8, 61, 58, 0.08)',
    width: '100%',
  } as any,
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f3ff',
    flexWrap: 'wrap',
    backgroundColor: '#f5f3ff',
    gap: 12,
    zIndex: 100,
  },
  toolbarLabel: {
    fontSize: 13,
    color: '#6b7280',
    fontWeight: '600',
    marginHorizontal: 4,
  },
  sizeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
    zIndex: 20,
  },
  sizeDropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ede9fe',
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 7,
    backgroundColor: '#ffffff',
  },
  sizeDropdownText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2e1065',
    marginRight: 4,
  },
  sizeDropdownCaret: {
    fontSize: 11,
    color: '#6b7280',
  },
  sizeMenu: {
    position: 'absolute',
    top: 38,
    left: 40,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ede9fe',
    zIndex: 1000,
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
  } as any,
  sizeMenuItem: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    minWidth: 80,
  },
  sizeMenuItemActive: {
    backgroundColor: '#f5f3ff',
  },
  sizeMenuItemText: {
    fontSize: 13,
    color: '#6b7280',
  },
  sizeMenuItemTextActive: {
    color: '#7c3aed',
    fontWeight: '700',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ede9fe',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#ffffff',
    minWidth: 240,
    flex: 1,
    maxWidth: 400,
  },
  searchIcon: {
    fontSize: 14,
    marginRight: 8,
    opacity: 0.6,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#2e1065',
    fontWeight: '500',
    outlineStyle: 'none',
  } as any,
  clearBtn: {
    padding: 4,
    backgroundColor: '#ede9fe',
    borderRadius: 10,
    marginLeft: 4,
  },
  clearBtnText: {
    fontSize: 10,
    color: '#6b7280',
    fontWeight: 'bold',
  },
  recordPill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    backgroundColor: '#f5f3ff',
    borderWidth: 1,
    borderColor: '#c4b5fd',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  recordPillValue: {
    color: '#7c3aed',
    fontSize: 13,
    fontWeight: '900',
  },
  recordPillLabel: {
    color: '#6b7280',
    fontSize: 12,
    fontWeight: '800',
  },
  headerRow: {
    flexDirection: 'row',
    backgroundColor: '#2e1065',
    paddingVertical: 12,
    minWidth: '100%',
  },
  headerCell: {
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  headerText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#f5f3ff',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  dataRow: {
    flexDirection: 'row',
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f3ff',
    alignItems: 'center',
    minWidth: '100%',
    backgroundColor: '#ffffff',
  },
  dataRowAlt: {
    backgroundColor: '#faf5ff',
  },
  dataCell: {
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  dataCellText: {
    fontSize: 13,
    color: '#4c1d95',
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    backgroundColor: '#ffffff',
    minWidth: '100%',
  },
  emptyText: {
    fontSize: 14,
    color: '#9ca3af',
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#f5f3ff',
    backgroundColor: '#ffffff',
    flexWrap: 'wrap',
    gap: 12,
  },
  footerInfo: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '600',
  },
  pagination: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pageBtn: {
    borderWidth: 1,
    borderColor: '#ede9fe',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#ffffff',
  },
  pageBtnActive: {
    backgroundColor: '#7c3aed',
    borderColor: '#7c3aed',
  },
  pageBtnDisabled: {
    opacity: 0.4,
    backgroundColor: '#f5f3ff',
  },
  pageBtnText: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '700',
  },
  pageBtnTextActive: {
    color: '#ffffff',
  },
});
