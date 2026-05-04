import { useEffect, useMemo, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ActionButton } from '@/components/action-button';
import { AssignScanBanner } from '@/components/assign/assign-scan-banner';
import { BarcodeScannerPanel } from '@/components/barcode-scanner-panel';
import { LabeledInput } from '@/components/forms/labeled-input';
import { HeaderHelpButton } from '@/components/navigation/header-help-button';
import { ScreenContainer } from '@/components/screen-container';
import { ElevatedCard } from '@/components/ui/elevated-card';
import { PillChip } from '@/components/ui/pill-chip';
import { SectionHeading } from '@/components/ui/section-heading';
import { PAGE_HELP } from '@/content/page-help';
import { CreateItemModal } from '@/features/scan/components/create-item-modal';
import { CreateLocationModal } from '@/features/scan/components/create-location-modal';
import { ItemReadyModal } from '@/features/scan/components/item-ready-modal';
import { ScanLookupStatePanel } from '@/features/scan/components/scan-lookup-state-panel';
import { mapAssignLocations, mapItemMatch, mapLocationMatch } from '@/features/scan/mappers';
import { CreateBoxPromptState, CreateItemPromptState, LookupState, ScanIntent } from '@/features/scan/types';
import { useAssignScanSession } from '@/hooks/use-assign-scan-session';
import { APP_ROUTES } from '@/navigation/routes';
import { createBox, findBoxesByBarcodePrefix, getBoxByBarcode } from '@/repositories/boxes-repository';
import { DuplicateBarcodeError } from '@/repositories/errors';
import { markItemAsFood } from '@/repositories/food-profiles-repository';
import { assignItemToBox, listLocationsForItem } from '@/repositories/item-locations-repository';
import { createItem, findItemsByBarcodePrefix, getItemByBarcode, getItemById } from '@/repositories/items-repository';
import {
  normalizeScannedBarcode,
  ScanMode,
  scanModeDescription,
  scanModeTitle
} from '@/services/barcode-service';
import { playScanFailureFeedback, playScanSuccessFeedback } from '@/services/scan-feedback-service';
import { colors, spacing, typography } from '@/theme';

function normalizeScanIntent(intent: string | undefined): ScanIntent {
  return intent === 'food-stock' ? 'food-stock' : 'default';
}

export default function ScanTabScreen() {
  const params = useLocalSearchParams<{ mode?: string; itemId?: string; intent?: string }>();
  const initialMode: ScanMode = useMemo(() => {
    if (params.mode === 'box') {
      return 'box';
    }
    if (params.mode === 'assign') {
      return 'assign';
    }
    return 'item';
  }, [params.mode]);
  const scanIntent = useMemo(() => normalizeScanIntent(params.intent), [params.intent]);

  const [mode, setMode] = useState<ScanMode>(initialMode);
  const [lookup, setLookup] = useState<LookupState>({ status: 'idle', barcode: '', target: 'item' });
  const [manualBarcode, setManualBarcode] = useState('');
  const [scanActive, setScanActive] = useState(true);
  const [showReadyModal, setShowReadyModal] = useState(false);
  const [createItemPrompt, setCreateItemPrompt] = useState<CreateItemPromptState>({ visible: false, barcode: '' });
  const [createBoxPrompt, setCreateBoxPrompt] = useState<CreateBoxPromptState>({ visible: false, barcode: '' });
  const [quickItemName, setQuickItemName] = useState('');
  const [working, setWorking] = useState(false);

  const { selectedItem, awaitingBoxScan, setSelectedItem, reset: resetAssignSession } = useAssignScanSession();

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (mode !== 'assign' || typeof params.itemId !== 'string' || !params.itemId) {
      return;
    }

    const itemId = params.itemId;
    void (async () => {
      const foundItem = await getItemById(itemId);
      if (!foundItem) {
        return;
      }

      setSelectedItem({
        id: foundItem.item.id,
        name: foundItem.item.name,
        barcode: foundItem.item.barcode,
        photoUri: foundItem.item.photoUri,
        locations: mapAssignLocations(foundItem)
      });
    })();
  }, [mode, params.itemId, setSelectedItem]);

  const closeAssignPrompts = () => {
    setShowReadyModal(false);
    setCreateItemPrompt({ visible: false, barcode: '' });
    setCreateBoxPrompt({ visible: false, barcode: '' });
    setQuickItemName('');
  };

  const nextTarget = (scanMode: ScanMode, hasItemSelected: boolean): 'item' | 'box' => {
    if (scanMode === 'box') {
      return 'box';
    }

    if (scanMode === 'assign' && hasItemSelected) {
      return 'box';
    }

    return 'item';
  };

  const resetAssignWorkflow = () => {
    resetAssignSession();
    closeAssignPrompts();
    setLookup({ status: 'idle', barcode: '', target: 'item' });
    setManualBarcode('');
    setScanActive(true);
  };

  const clearLookup = (scanMode = mode, hasItemSelected = awaitingBoxScan) => {
    setLookup({ status: 'idle', barcode: '', target: nextTarget(scanMode, hasItemSelected) });
    setScanActive(true);
    setManualBarcode('');
  };

  const openCreateItemModal = (barcode: string) => {
    setShowReadyModal(false);
    setCreateBoxPrompt({ visible: false, barcode: '' });
    setCreateItemPrompt({ visible: true, barcode });
    setQuickItemName('');
    clearLookup();
    setScanActive(false);
  };

  const openCreateLocationModal = (barcode: string) => {
    setShowReadyModal(false);
    setCreateItemPrompt({ visible: false, barcode: '' });
    setCreateBoxPrompt({ visible: true, barcode });
    clearLookup();
    setScanActive(false);
  };

  const startAssignFlowWithItem = (item: {
    id: string;
    name: string;
    barcode: string | null;
    photoUri: string | null;
    locations: Array<{
      boxId: string;
      name: string;
      barcode: string;
      isPrimary: boolean;
    }>;
  }) => {
    setSelectedItem(item);
    setLookup({ status: 'idle', barcode: '', target: 'box' });
    setManualBarcode('');
    setShowReadyModal(true);
  };

  const completeAssignAndReset = (
    title: string,
    message: string,
    options?: { renameBoxId?: string }
  ) => {
    if (options?.renameBoxId) {
      Alert.alert(title, message, [
        {
          text: 'OK',
          onPress: () => {
            resetAssignWorkflow();
            setMode('assign');
          }
        },
        {
          text: 'Rename Now',
          onPress: () => {
            resetAssignWorkflow();
            setMode('assign');
            router.push(APP_ROUTES.boxEdit({ boxId: options.renameBoxId }));
          }
        }
      ]);
      return;
    }

    Alert.alert(title, message, [
      {
        text: 'OK',
        onPress: () => {
          resetAssignWorkflow();
          setMode('assign');
        }
      }
    ]);
  };

  const handleCreateMissingItem = async () => {
    const barcode = createItemPrompt.barcode;
    const cleanedName = quickItemName.trim();
    const shouldOpenFoodFlow = mode === 'item' && scanIntent === 'food-stock';

    if (!barcode) {
      return;
    }

    if (!cleanedName) {
      Alert.alert('Name required', 'Please enter an item name before creating this item.');
      return;
    }

    setWorking(true);
    try {
      const created = await createItem({
        name: cleanedName,
        barcode,
        photoUri: null,
        notes: null,
        initialBoxId: null,
        aliases: [],
        tags: []
      });

      if (shouldOpenFoodFlow) {
        await markItemAsFood(created.id);
      }

      await playScanSuccessFeedback();
      setCreateItemPrompt({ visible: false, barcode: '' });
      setQuickItemName('');

      if (shouldOpenFoodFlow) {
        openFoundItem(created.id);
        return;
      }

      startAssignFlowWithItem({
        id: created.id,
        name: created.name,
        barcode: created.barcode,
        photoUri: created.photoUri,
        locations: []
      });
      return;
    } catch (error) {
      if (error instanceof DuplicateBarcodeError) {
        const existing = await getItemByBarcode(barcode);
        if (existing) {
          if (shouldOpenFoodFlow) {
            await markItemAsFood(existing.item.id);
          }

          await playScanSuccessFeedback();
          setCreateItemPrompt({ visible: false, barcode: '' });
          setQuickItemName('');

          if (shouldOpenFoodFlow) {
            openFoundItem(existing.item.id);
            return;
          }

          startAssignFlowWithItem({
            id: existing.item.id,
            name: existing.item.name,
            barcode: existing.item.barcode,
            photoUri: existing.item.photoUri,
            locations: mapAssignLocations(existing)
          });
          return;
        }
      }

      await playScanFailureFeedback();
      Alert.alert('Create item failed', error instanceof Error ? error.message : 'Unable to create item right now.');
    } finally {
      setWorking(false);
      setScanActive(true);
    }
  };

  const handleCreateQuickBoxAndAssign = async () => {
    const barcode = createBoxPrompt.barcode;
    if (!barcode || !selectedItem) {
      return;
    }

    setWorking(true);
    try {
      let box = await getBoxByBarcode(barcode);
      let quickCreated = false;

      if (!box) {
        box = await createBox({
          name: barcode,
          barcode,
          locationNote: null,
          notes: null,
          photoUri: null
        });
        quickCreated = true;
      }

      const existingLocations = await listLocationsForItem(selectedItem.id);
      const alreadyAssigned = existingLocations.some((location) => location.boxId === box.id);

      await assignItemToBox({
        itemId: selectedItem.id,
        boxId: box.id,
        makePrimary: false
      });

      await playScanSuccessFeedback();
      setCreateBoxPrompt({ visible: false, barcode: '' });

      const base = alreadyAssigned
        ? `${selectedItem.name} is already stored in ${box.name}.`
        : `${selectedItem.name} is now stored in ${box.name}.`;

      if (quickCreated) {
        completeAssignAndReset(
          alreadyAssigned ? 'Already Assigned' : 'Assigned',
          `${base} New location name defaults to barcode: ${box.name}.`,
          { renameBoxId: box.id }
        );
        return;
      }

      completeAssignAndReset(alreadyAssigned ? 'Already Assigned' : 'Assigned', base);
    } catch (error) {
      if (error instanceof DuplicateBarcodeError) {
        const existingBox = await getBoxByBarcode(barcode);
        if (existingBox) {
          const existingLocations = await listLocationsForItem(selectedItem.id);
          const alreadyAssigned = existingLocations.some((location) => location.boxId === existingBox.id);

          await assignItemToBox({
            itemId: selectedItem.id,
            boxId: existingBox.id,
            makePrimary: false
          });

          await playScanSuccessFeedback();
          setCreateBoxPrompt({ visible: false, barcode: '' });

          const base = alreadyAssigned
            ? `${selectedItem.name} is already stored in ${existingBox.name}.`
            : `${selectedItem.name} is now stored in ${existingBox.name}.`;

          completeAssignAndReset(alreadyAssigned ? 'Already Assigned' : 'Assigned', base);
          setWorking(false);
          return;
        }
      }

      await playScanFailureFeedback();
      Alert.alert('Create location failed', error instanceof Error ? error.message : 'Unable to create location right now.');
    } finally {
      setWorking(false);
      setScanActive(true);
    }
  };

  const handleLookup = async (rawBarcode: string, source: 'scan' | 'manual' = 'scan') => {
    const barcode = normalizeScannedBarcode(rawBarcode);
    if (!barcode) {
      return;
    }

    setScanActive(false);

    let shouldReactivate = true;

    try {
      if (mode === 'item') {
        let found = null;
        if (source === 'manual') {
          const matches = await findItemsByBarcodePrefix(barcode, 12);
          if (matches.length > 1) {
            setLookup({
              status: 'matches',
              barcode,
              target: 'item',
              message: `${matches.length} items match this starting barcode. Select one.`,
              itemMatches: matches.map(mapItemMatch)
            });
            return;
          }
          found = matches[0] ?? null;
        } else {
          found = await getItemByBarcode(barcode);
        }

        if (found) {
          await playScanSuccessFeedback();
          openFoundItem(found.item.id);
          return;
        }

        await playScanFailureFeedback();

        if (scanIntent === 'food-stock') {
          openCreateItemModal(barcode);
          shouldReactivate = false;
          return;
        }

        setLookup({
          status: 'not-found',
          barcode,
          target: 'item',
          message: source === 'manual'
            ? 'No item barcode starts with this value.'
            : 'Item not found in local storage.'
        });
        return;
      }

      if (mode === 'box') {
        let foundBox = null;
        if (source === 'manual') {
          const matches = await findBoxesByBarcodePrefix(barcode, 12);
          if (matches.length > 1) {
            setLookup({
              status: 'matches',
              barcode,
              target: 'box',
              message: `${matches.length} locations match this starting barcode. Select one.`,
              locationMatches: matches.map(mapLocationMatch)
            });
            return;
          }
          foundBox = matches[0] ?? null;
        } else {
          foundBox = await getBoxByBarcode(barcode);
        }

        if (foundBox) {
          await playScanSuccessFeedback();
          router.replace({ pathname: '/boxes/[boxId]', params: { boxId: foundBox.id, fromScan: '1' } });
          return;
        }

        await playScanFailureFeedback();
        setLookup({
          status: 'not-found',
          barcode,
          target: 'box',
          message: source === 'manual'
            ? 'No location barcode starts with this value.'
            : 'Location not found in local storage.'
        });
        return;
      }

      if (!awaitingBoxScan) {
        const foundItem = await getItemByBarcode(barcode);
        if (foundItem) {
          await playScanSuccessFeedback();
          startAssignFlowWithItem({
            id: foundItem.item.id,
            name: foundItem.item.name,
            barcode: foundItem.item.barcode,
            photoUri: foundItem.item.photoUri,
            locations: mapAssignLocations(foundItem)
          });
          shouldReactivate = false;
          return;
        }

        await playScanFailureFeedback();
        openCreateItemModal(barcode);
        shouldReactivate = false;
        return;
      }

      if (!selectedItem) {
        await playScanFailureFeedback();
        setLookup({
          status: 'error',
          barcode,
          target: 'item',
          message: 'Scan an item first in Assign mode.'
        });
        return;
      }

      const foundBox = await getBoxByBarcode(barcode);
      if (!foundBox) {
        await playScanFailureFeedback();
        openCreateLocationModal(barcode);
        shouldReactivate = false;
        return;
      }

      const existingLocations = await listLocationsForItem(selectedItem.id);
      const alreadyAssigned = existingLocations.some((location) => location.boxId === foundBox.id);

      await assignItemToBox({
        itemId: selectedItem.id,
        boxId: foundBox.id,
        makePrimary: false
      });
      await playScanSuccessFeedback();

      shouldReactivate = false;
      completeAssignAndReset(
        alreadyAssigned ? 'Already Assigned' : 'Assigned',
        alreadyAssigned
          ? `${selectedItem.name} is already stored in ${foundBox.name}.`
          : `${selectedItem.name} is now stored in ${foundBox.name}.`
      );
    } catch (error) {
      await playScanFailureFeedback();
      setLookup({
        status: 'error',
        barcode,
        target: awaitingBoxScan ? 'box' : 'item',
        message: error instanceof Error ? error.message : 'Unable to process barcode.'
      });
    } finally {
      if (shouldReactivate) {
        setTimeout(() => {
          setScanActive(true);
        }, 900);
      }
    }
  };

  const manualLabel = mode === 'assign'
    ? awaitingBoxScan ? 'Location Barcode' : 'Item Barcode'
    : mode === 'item'
      ? 'Item Barcode'
      : 'Location Barcode';
  const manualPlaceholder = mode === 'assign'
    ? 'Type barcode when scan is not possible'
    : 'Type full or starting barcode digits';

  const hasBlockingModal = showReadyModal || createItemPrompt.visible || createBoxPrompt.visible;
  const scannerShouldBeActive = scanActive && !hasBlockingModal;
  const closeReadyModal = () => {
    setShowReadyModal(false);
    setScanActive(true);
  };
  const closeCreateItemModal = () => {
    setCreateItemPrompt({ visible: false, barcode: '' });
    setQuickItemName('');
    setScanActive(true);
  };
  const closeCreateLocationModal = () => {
    setCreateBoxPrompt({ visible: false, barcode: '' });
    setScanActive(true);
  };

  const submitManualLookup = () => {
    void handleLookup(manualBarcode, 'manual');
  };

  const openFoundItem = (itemId: string) => {
    if (scanIntent === 'food-stock') {
      router.replace(APP_ROUTES.foodDetail(itemId));
      return;
    }

    router.replace({ pathname: '/items/[itemId]', params: { itemId, fromScan: '1' } });
  };

  return (
    <ScreenContainer withTabPadding>
      <SectionHeading
        title="Scan"
        right={<HeaderHelpButton title={PAGE_HELP.scan.title} message={PAGE_HELP.scan.message} />}
      />

      <View style={{ flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' }}>
        <PillChip
          label="Find Item"
          active={mode === 'item'}
          onPress={() => {
            setMode('item');
            resetAssignWorkflow();
            setLookup({ status: 'idle', barcode: '', target: 'item' });
          }}
        />
        <PillChip
          label="Find Location"
          active={mode === 'box'}
          onPress={() => {
            setMode('box');
            resetAssignWorkflow();
            setLookup({ status: 'idle', barcode: '', target: 'box' });
          }}
        />
        <PillChip
          label="Assign"
          active={mode === 'assign'}
          onPress={() => {
            setMode('assign');
            closeAssignPrompts();
            setLookup({ status: 'idle', barcode: '', target: awaitingBoxScan ? 'box' : 'item' });
          }}
        />
      </View>

      {mode === 'item' && scanIntent === 'food-stock' ? (
        <ElevatedCard>
          <Text style={{ color: colors.text, fontWeight: '800', fontSize: typography.body.fontSize }} selectable>
            Food Stock Mode
          </Text>
          <Text style={{ color: colors.textMuted, fontSize: typography.bodySmall.fontSize }} selectable>
            Scan or lookup an item barcode to open food quantity and expiry actions.
          </Text>
        </ElevatedCard>
      ) : null}

      {mode === 'assign' && selectedItem ? (
        <AssignScanBanner
          itemName={selectedItem.name}
          itemBarcode={selectedItem.barcode}
          itemPhotoUri={selectedItem.photoUri}
          onClear={() => {
            resetAssignWorkflow();
            setLookup({ status: 'idle', barcode: '', target: 'item' });
            setMode('assign');
          }}
        />
      ) : null}

      <BarcodeScannerPanel
        title={scanModeTitle(mode)}
        helpMessage={scanModeDescription(mode)}
        active={scannerShouldBeActive}
        height={240}
        onScanned={(value) => {
          void handleLookup(value);
        }}
      />

      <ElevatedCard>
        <Text style={{ fontSize: typography.body.fontSize, fontWeight: '800', color: colors.text }} selectable>
          Manual
        </Text>
        <LabeledInput
          label={manualLabel}
          value={manualBarcode}
          onChangeText={setManualBarcode}
          placeholder={manualPlaceholder}
          autoCapitalize="characters"
          returnKeyType={mode === 'assign' && awaitingBoxScan ? 'done' : 'search'}
          onSubmitEditing={submitManualLookup}
        />
        <ActionButton
          label={mode === 'assign' && awaitingBoxScan ? 'Assign' : 'Lookup'}
          iconName={mode === 'assign' && awaitingBoxScan ? 'link-outline' : 'search-outline'}
          onPress={submitManualLookup}
        />
      </ElevatedCard>

      {!hasBlockingModal ? (
        <ScanLookupStatePanel
          lookup={lookup}
          scanIntent={scanIntent}
          onOpenItem={openFoundItem}
          onCreateItem={openCreateItemModal}
          onCreateLocation={(barcode) => {
            router.push(APP_ROUTES.boxEdit({ barcode }));
          }}
          onScanAgain={clearLookup}
        />
      ) : null}

      <ItemReadyModal
        visible={showReadyModal}
        selectedItem={selectedItem}
        onClose={closeReadyModal}
      />

      <CreateItemModal
        visible={createItemPrompt.visible}
        barcode={createItemPrompt.barcode}
        isFoodMode={scanIntent === 'food-stock' && mode === 'item'}
        quickItemName={quickItemName}
        working={working}
        onQuickItemNameChange={setQuickItemName}
        onCreate={() => {
          void handleCreateMissingItem();
        }}
        onCancel={closeCreateItemModal}
      />

      <CreateLocationModal
        visible={createBoxPrompt.visible}
        barcode={createBoxPrompt.barcode}
        working={working}
        onCreate={() => {
          void handleCreateQuickBoxAndAssign();
        }}
        onCancel={closeCreateLocationModal}
      />
    </ScreenContainer>
  );
}
