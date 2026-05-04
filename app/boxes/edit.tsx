import { useEffect, useMemo, useState } from 'react';
import { Alert, Text } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { BarcodeInput } from '@/components/forms/barcode-input';
import { HeaderActionButton } from '@/components/navigation/header-action-button';
import { HeaderHelpButton } from '@/components/navigation/header-help-button';
import { LabeledInput } from '@/components/forms/labeled-input';
import { ScreenContainer } from '@/components/screen-container';
import { FormSectionCard } from '@/components/ui/form-section-card';
import { SectionHeading } from '@/components/ui/section-heading';
import { PAGE_HELP } from '@/content/page-help';
import { APP_ROUTES } from '@/navigation/routes';
import {
  createBox,
  getBoxById,
  updateBox
} from '@/repositories/boxes-repository';
import { DuplicateBarcodeError } from '@/repositories/errors';
import { BoxFormValues } from '@/types/forms';
import { colors } from '@/theme';

interface PreservedBoxFields {
  photoUri: string | null;
  locationNote: string | null;
  notes: string | null;
}

function initialValues(): BoxFormValues {
  return {
    name: '',
    barcode: ''
  };
}

export default function EditBoxScreen() {
  const params = useLocalSearchParams<{ boxId?: string; barcode?: string }>();

  const isEditing = useMemo(() => typeof params.boxId === 'string' && params.boxId.length > 0, [params.boxId]);
  const [values, setValues] = useState<BoxFormValues>(initialValues);
  const [preservedFields, setPreservedFields] = useState<PreservedBoxFields>({
    photoUri: null,
    locationNote: null,
    notes: null
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        if (isEditing && typeof params.boxId === 'string') {
          const existing = await getBoxById(params.boxId);
          if (!existing) {
            Alert.alert('Location not found', 'This location may have been deleted.');
            router.replace(APP_ROUTES.tabs.home);
            return;
          }

          setValues({
            name: existing.name,
            barcode: existing.barcode
          });

          setPreservedFields({
            photoUri: existing.photoUri,
            locationNote: existing.locationNote,
            notes: existing.notes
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
  }, [isEditing, params.barcode, params.boxId]);

  const save = async () => {
    if (!values.name.trim()) {
      Alert.alert('Name required', 'Please enter a location name.');
      return;
    }

    if (!values.barcode.trim()) {
      Alert.alert('Barcode required', 'Please scan or enter a barcode for this location.');
      return;
    }

    setSaving(true);
    try {
      if (isEditing && typeof params.boxId === 'string') {
        const updated = await updateBox(params.boxId, {
          name: values.name,
          barcode: values.barcode,
          photoUri: preservedFields.photoUri,
          locationNote: preservedFields.locationNote,
          notes: preservedFields.notes
        });

        if (!updated) {
          Alert.alert('Not found', 'Location no longer exists.');
          router.replace(APP_ROUTES.tabs.home);
          return;
        }

        router.replace(APP_ROUTES.boxDetail(updated.id));
        return;
      }

      const created = await createBox({
        name: values.name,
        barcode: values.barcode,
        photoUri: null,
        locationNote: null,
        notes: null
      });

      router.replace(APP_ROUTES.boxDetail(created.id));
    } catch (error) {
      if (error instanceof DuplicateBarcodeError) {
        const duplicateType = error.entityType === 'box' ? 'location' : error.entityType;
        Alert.alert('Duplicate barcode', `Barcode ${error.barcode} is already used by another ${duplicateType}.`);
      } else {
        Alert.alert('Save failed', error instanceof Error ? error.message : 'Unable to save location.');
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
          Loading location form...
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
        title={isEditing ? 'Edit Location' : 'Add Location'}
        right={<HeaderHelpButton title={PAGE_HELP.boxForm.title} message={PAGE_HELP.boxForm.message} />}
      />

      <FormSectionCard title="Location details">
        <LabeledInput
          label="Location Name"
          value={values.name}
          onChangeText={(value) => setValues((prev) => ({ ...prev, name: value }))}
          placeholder="Example: Garage Shelf A-03"
        />

        <BarcodeInput
          label="Barcode"
          value={values.barcode}
          onChangeText={(value) => setValues((prev) => ({ ...prev, barcode: value }))}
        />
      </FormSectionCard>
    </ScreenContainer>
  );
}
