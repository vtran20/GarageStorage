import { useCallback, useEffect, useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ActionButton } from '@/components/action-button';
import { EmptyState } from '@/components/empty-state';
import { HeaderHelpButton } from '@/components/navigation/header-help-button';
import { ScreenContainer } from '@/components/screen-container';
import { SearchResultCard } from '@/components/search/search-result-card';
import { ElevatedCard } from '@/components/ui/elevated-card';
import { PillChip } from '@/components/ui/pill-chip';
import { SectionHeading } from '@/components/ui/section-heading';
import { PAGE_HELP } from '@/content/page-help';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { APP_ROUTES } from '@/navigation/routes';
import {
  addRecentSearch,
  clearRecentSearches,
  listRecentSearches
} from '@/repositories/recent-searches-repository';
import { searchItemsByText } from '@/repositories/search-repository';
import { ItemSearchResult, RecentSearchEntity } from '@/types/entities';
import { colors, radii, spacing, typography } from '@/theme';

type FindScope = 'all' | 'food';

function normalizeScope(scope: string | undefined): FindScope {
  return scope === 'food' ? 'food' : 'all';
}

export default function FindTabScreen() {
  const params = useLocalSearchParams<{ q?: string; scope?: string }>();
  const initialScope = normalizeScope(params.scope);
  const [query, setQuery] = useState(typeof params.q === 'string' ? params.q : '');
  const [scope, setScope] = useState<FindScope>(initialScope);
  const [results, setResults] = useState<ItemSearchResult[]>([]);
  const [recentSearches, setRecentSearches] = useState<RecentSearchEntity[]>([]);
  const [loading, setLoading] = useState(false);

  const debouncedQuery = useDebouncedValue(query, 180);

  const loadRecentSearches = useCallback(async () => {
    const data = await listRecentSearches(10);
    setRecentSearches(data);
  }, []);

  const performSearch = useCallback(async (searchText: string, saveHistory: boolean) => {
    const cleaned = searchText.trim();
    if (!cleaned) {
      setResults([]);
      return;
    }

    setLoading(true);
    try {
      const data = await searchItemsByText(cleaned, 50, { scope });
      setResults(data);
      if (saveHistory) {
        await addRecentSearch(cleaned);
        await loadRecentSearches();
      }
    } finally {
      setLoading(false);
    }
  }, [loadRecentSearches, scope]);

  useEffect(() => {
    setScope(initialScope);
  }, [initialScope]);

  useEffect(() => {
    void loadRecentSearches();
  }, [loadRecentSearches]);

  useEffect(() => {
    void performSearch(debouncedQuery, false);
  }, [debouncedQuery, performSearch]);

  const submitSearch = () => {
    void performSearch(query, true);
  };

  return (
    <ScreenContainer withTabPadding>
      <SectionHeading
        title="Find"
        right={<HeaderHelpButton title={PAGE_HELP.find.title} message={PAGE_HELP.find.message} />}
      />

      <ElevatedCard>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Try: red cable"
          autoCapitalize="none"
          returnKeyType="search"
          onSubmitEditing={submitSearch}
          placeholderTextColor={colors.textMuted}
          style={{
            minHeight: 48,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: radii.md,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.sm,
            fontSize: typography.body.fontSize,
            backgroundColor: colors.surface,
            color: colors.text
          }}
        />

        <ActionButton
          label="Search"
          iconName="search-outline"
          onPress={submitSearch}
        />

        <View style={{ flexDirection: 'row', gap: spacing.xs, flexWrap: 'wrap' }}>
          <PillChip
            label="All"
            active={scope === 'all'}
            onPress={() => setScope('all')}
          />
          <PillChip
            label="Food"
            active={scope === 'food'}
            onPress={() => setScope('food')}
          />
        </View>
      </ElevatedCard>

      {!query.trim() ? (
        <View style={{ gap: spacing.sm }}>
          <Text style={{ fontSize: typography.h3.fontSize, fontWeight: '800', color: colors.text }} selectable>
            Recent Searches
          </Text>

          {recentSearches.length === 0 ? (
            <EmptyState
              title="No recent searches"
              message="Search for an item and recent query chips will appear here."
            />
          ) : (
            <ElevatedCard>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
                {recentSearches.map((entry) => (
                  <PillChip
                    key={`${entry.id}-${entry.query}`}
                    label={entry.query}
                    onPress={() => {
                      setQuery(entry.query);
                      void performSearch(entry.query, false);
                    }}
                  />
                ))}
              </View>
              <ActionButton
                label="Clear History"
                iconName="close-circle-outline"
                onPress={() => {
                  void (async () => {
                    await clearRecentSearches();
                    await loadRecentSearches();
                  })();
                }}
                variant="danger"
              />
            </ElevatedCard>
          )}
        </View>
      ) : (
        <View style={{ gap: spacing.sm }}>
          <Text style={{ fontSize: typography.h3.fontSize, fontWeight: '800', color: colors.text }} selectable>
            Results ({results.length})
          </Text>

          {loading ? (
            <Text style={{ color: colors.textMuted }} selectable>
              Searching local data...
            </Text>
          ) : null}

          {!loading && results.length === 0 ? (
            <EmptyState
              title="No matches"
              message="Try a different name, tag, or location keyword."
            />
          ) : (
            <View style={{ gap: spacing.sm }}>
              {results.map((result) => (
                <SearchResultCard
                  key={result.item.id}
                  result={result}
                  onPress={() => {
                    void addRecentSearch(query.trim());
                    if (scope === 'food') {
                      router.push(APP_ROUTES.foodDetail(result.item.id));
                      return;
                    }
                    router.push(APP_ROUTES.itemDetail(result.item.id));
                  }}
                />
              ))}
            </View>
          )}
        </View>
      )}
    </ScreenContainer>
  );
}
