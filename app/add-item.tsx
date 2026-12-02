import React, { useEffect, useRef, useState } from 'react';
import { Image, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Camera, ImagePlus } from 'lucide-react-native';
import { Screen, ScreenHeader } from '../components/Screen';
import { AppButton } from '../components/AppButton';
import { Chip } from '../components/Chip';
import { useAuth } from '../hooks/useAuth';
import { useCloset } from '../hooks/useCloset';
import { addItem, deleteItem, updateItem, uploadImage } from '../services/closetService';
import { CATEGORIES, CATEGORY_LABELS, COLOR_OPTIONS, STYLE_TAGS } from '../constants/categories';
import { Category } from '../types/clothing';
import { colors } from '../constants/colors';
import { radius, spacing } from '../constants/spacing';
import { confirmAction, errMsg, notify } from '../lib/utils';

export default function AddItemScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { user } = useAuth();
  const { items, refresh } = useCloset();
  const existing = id ? items.find((i) => i.id === id) : undefined;

  const [name, setName] = useState('');
  const [category, setCategory] = useState<Category>('tops');
  const [selColors, setSelColors] = useState<string[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [localUri, setLocalUri] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const filled = useRef(false);

  useEffect(() => { refresh(); }, [refresh]);
  useEffect(() => {
    if (existing && !filled.current) {
      filled.current = true;
      setName(existing.name);
      setCategory(existing.category);
      setSelColors(existing.colors);
      setTags(existing.style_tags);
    }
  }, [existing]);

  const toggle = (list: string[], v: string, set: (x: string[]) => void) =>
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const pickImage = async (fromCamera: boolean) => {
    const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], allowsEditing: true, aspect: [3, 4], quality: 0.6 };
    if (fromCamera) {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) return notify('Camera permission needed');
    }
    const res = fromCamera ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
    if (!res.canceled) setLocalUri(res.assets[0].uri);
  };

  const save = async () => {
    if (!user) return;
    if (!name.trim()) return notify('Give it a name');
    if (!existing && !localUri) return notify('Add a photo', 'Take or choose a picture of the item.');
    setBusy(true);
    try {
      let image_path = existing?.image_path ?? null;
      if (localUri) image_path = await uploadImage(user.id, localUri);
      const payload = { name: name.trim(), category, colors: selColors, style_tags: tags, image_path };
      if (existing) await updateItem(existing.id, payload);
      else await addItem(user.id, payload);
      router.back();
    } catch (e) {
      notify('Could not save', errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!existing) return;
    if (!(await confirmAction('Delete item?', `Remove "${existing.name}" from your closet?`))) return;
    try {
      await deleteItem(existing);
      router.back();
    } catch (e) {
      notify('Could not delete', errMsg(e));
    }
  };

  const preview = localUri ?? existing?.image_url;

  return (
    <Screen>
      <ScreenHeader title={existing ? 'Edit piece' : 'Add a piece'} right={<Pressable onPress={() => router.back()}>
          <Text style={{ color: colors.lightViolet, fontWeight: '700' }}>Close</Text>
        </Pressable>} />

      <View style={styles.preview}>
        {preview ? <Image source={{ uri: preview }} style={{ width: '100%', height: '100%' }} /> : <ImagePlus color={colors.muted} size={44} />}
      </View>
      <View style={styles.row}>
        <AppButton title="CHOOSE PHOTO" variant="ghost" onPress={() => pickImage(false)} style={{ flex: 1 }} />
        {Platform.OS !== 'web' && <AppButton title="CAMERA" variant="ghost" onPress={() => pickImage(true)} style={{ flex: 1 }} />}
      </View>

      <Text style={styles.label}>Name</Text>
      <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="e.g. Black denim jacket" placeholderTextColor={colors.muted} />

      <Text style={styles.label}>Category</Text>
      <View style={styles.wrap}>
        {CATEGORIES.map((c) => <Chip key={c} label={CATEGORY_LABELS[c]} active={category === c} onPress={() => setCategory(c)} />)}
      </View>

      <Text style={styles.label}>Colours</Text>
      <View style={styles.wrap}>
        {COLOR_OPTIONS.map((c) => {
          const on = selColors.includes(c.name);
          return (
            <Pressable key={c.name} onPress={() => toggle(selColors, c.name, setSelColors)} style={[styles.swatch, { backgroundColor: c.hex }, on && styles.swatchOn]} accessibilityLabel={c.name} />
          );
        })}
      </View>

      <Text style={styles.label}>Style tags</Text>
      <View style={styles.wrap}>
        {STYLE_TAGS.map((t) => <Chip key={t} label={t} active={tags.includes(t)} onPress={() => toggle(tags, t, setTags)} />)}
      </View>

      <AppButton title={existing ? 'SAVE CHANGES' : 'ADD TO CLOSET'} onPress={save} loading={busy} style={{ marginTop: spacing.lg }} />
      {existing ? <AppButton title="DELETE ITEM" variant="danger" onPress={remove} style={{ marginTop: spacing.md }} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  preview: { aspectRatio: 3 / 4, maxHeight: 360, alignSelf: 'center', width: '70%', borderRadius: radius.lg, backgroundColor: colors.graphite, borderWidth: 1, borderColor: colors.border.primary, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', marginBottom: spacing.md },
  row: { flexDirection: 'row', gap: spacing.md },
  label: { color: colors.ivory, fontWeight: '700', marginTop: spacing.lg, marginBottom: spacing.sm },
  input: { backgroundColor: colors.graphite, color: colors.ivory, borderRadius: radius.md, padding: 14, borderWidth: 1, borderColor: colors.border.primary },
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
  swatch: { width: 34, height: 34, borderRadius: 17, marginRight: 10, marginBottom: 10, borderWidth: 2, borderColor: colors.border.primary },
  swatchOn: { borderColor: colors.lightViolet, transform: [{ scale: 1.15 }] },
});
