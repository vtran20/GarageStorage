import { useEffect, useMemo, useState } from 'react';
import { Alert, Text } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { BarcodeInput } from '@/components/forms/barcode-input';
import { LabeledInput } from '@/components/forms/labeled-input';
import { HeaderActionButton } from '@/components/navigation/header-action-button';
import { HeaderHelpButton } from '@/components/navigation/header-help-button';
import { PhotoField } from '@/components/photo-field';
import { ScreenContainer } from '@/components/screen-container';
import { FormSectionCard } from '@/components/ui/form-section-card';
import { SectionHeading } from '@/components/ui/section-heading';
import { PAGE_HELP } from '@/content/page-help';
import { APP_ROUTES } from '@/navigation/routes';
import { DuplicateBarcodeError } from '@/repositories/errors';
import {
  createItem,
  getItemById,
  parseAliasesAndTags,
  updateItem
} from '@/repositories/items-repository';
import { ItemFormValues } from '@/types/forms';
import { colors } from '@/theme';

function initialValues(): ItemFormValues {
  return {
    name: '',
    barcode: '',
    photoUri: null,
    tagsText: ''
  };
}

export default function EditItemScreen() {
  const params = useLocalSearchParams<{ itemId?: string; barcode?: string }>();

  const isEditing = useMemo(() => typeof params.itemId === 'string' && params.itemId.length > 0, [params.itemId]);

  const [values, setValues] = useState<ItemFormValues>(initialValues);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        if (isEditing && typeof params.itemId === 'string') {
          const existing = await getItemById(params.itemId);
          if (!existing) {
            Alert.alert('Item not found', 'This item may have been deleted.');
            router.replace(APP_ROUTES.tabs.home);
            return;
          }

          setValues({
            name: existing.item.name,
            barcode: existing.item.barcode ?? '',
            photoUri: existing.item.photoUri,
            tagsText: existing.tags.join(', ')
          });
          return;
        }

        setValues((prev) => ({
          ...prev,
          barcode: typeof params.barcode === 'string' ? params.barcode : prev.barcode
        }));
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, [isEditing, params.barcode, params.itemId]);

  const save = async () => {
    if (!values.name.trim()) {
      Alert.alert('Name required', 'Please enter an item name.');
      return;
    }

    setSaving(true);
    try {
      const parsedTags = parseAliasesAndTags('', values.tagsText).tags;

      if (isEditing && typeof params.itemId === 'string') {
        const updated = await updateItem(params.itemId, {
          name: values.name,
          barcode: values.barcode.trim() || null,
          photoUri: values.photoUri,
          notes: null,
          initialBoxId: null,
          aliases: [],
          tags: parsedTags
        });

        if (!updated) {
          Alert.alert('Not found', 'Item no longer exists.');
          router.replace(APP_ROUTES.tabs.home);
          return;
        }

        router.replace(APP_ROUTES.itemDetail(updated.id));
        return;
      }

      const created = await createItem({
        name: values.name,
        barcode: values.barcode.trim() || null,
        photoUri: values.photoUri,
        notes: null,
        initialBoxId: null,
        aliases: [],
        tags: parsedTags
      });

      Alert.alert(
        'Item created',
        'Do you want to assign this new item to a location now?',
        [
          {
            text: 'Not now',
            style: 'cancel',
            onPress: () => {
              router.replace(APP_ROUTES.itemDetail(created.id));
            }
          },
          {
            text: 'Assign now',
            onPress: () => {
              router.replace({
                pathname: APP_ROUTES.tabs.scan,
                params: { mode: 'assign', itemId: created.id }
              });
            }
          }
        ]
      );
    } catch (error) {
      if (error instanceof DuplicateBarcodeError) {
        Alert.alert('Duplicate barcode', `Barcode ${error.barcode} is already used by another ${error.entityType}.`);
      } else {
        Alert.alert('Save failed', error instanceof Error ? error.message : 'Unable to save item.');
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <ScreenContainer>
        <Stack.Screen
          options={{
            headerRight: () => (
              <HeaderActionButton
                label="Save"
                onPress={() => undefined}
                disabled
              />
            )
          }}
        />
        <Text style={{ color: colors.textMuted }} selectable>
          Loading item form...
        </Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <Stack.Screen
        options={{
          headerRight: () => (
            <HeaderActionButton
              label={saving ? 'Saving...' : 'Save'}
              onPress={() => {
                void save();
              }}
              disabled={saving}
            />
          )
        }}
      />

      <SectionHeading
        title={isEditing ? 'Edit Item' : 'Add Item'}
        right={<HeaderHelpButton title={PAGE_HELP.itemForm.title} message={PAGE_HELP.itemForm.message} />}
      />

      <FormSectionCard title="Item details">
        <LabeledInput
          label="Item Name"
          value={values.name}
          onChangeText={(value) => setValues((prev) => ({ ...prev, name: value }))}
          placeholder="Example: Red extension cable"
        />

        <BarcodeInput
          label="Barcode"
          value={values.barcode}
          onChangeText={(value) => setValues((prev) => ({ ...prev, barcode: value }))}
        />

        <LabeledInput
          label="Tags"
          value={values.tagsText}
          onChangeText={(value) => setValues((prev) => ({ ...prev, tagsText: value }))}
          placeholder="Comma-separated tags"
          autoCapitalize="none"
        />
      </FormSectionCard>

      <PhotoField
        label="Item Photo"
        photoUri={values.photoUri}
        onChange={(uri) => setValues((prev) => ({ ...prev, photoUri: uri }))}
      />
    </ScreenContainer>
  );
}
