import { Ionicons } from '@expo/vector-icons';
import { ComponentProps, PropsWithChildren, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, TextInputProps, TextProps, View, ViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { colors as c, radius, shadow, typography } from '@/theme/tokens';

export function T({ style, ...props }: TextProps) { return <Text {...props} style={[s.text, style]} />; }
export function Icon({ name, color = c.blue, size = 22 }: { name: ComponentProps<typeof Ionicons>['name']; color?: string; size?: number }) { return <Ionicons name={name} color={color} size={size} />; }
export function Page({ children, title, subtitle, back = true, dark = false }: PropsWithChildren<{ title?: string; subtitle?: string; back?: boolean; dark?: boolean }>) {
  return <SafeAreaView edges={['top', 'left', 'right']} style={[s.safe, dark && { backgroundColor: c.navy }]}>
    <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.page}>
        {back && <Pressable accessibilityRole="button" accessibilityLabel="Retour" onPress={() => router.canGoBack() ? router.back() : router.replace('/')} style={s.back}><Icon name="chevron-back" color={c.text} /><T style={{ fontWeight: '600' }}>Retour</T></Pressable>}
        {Boolean(title) && <T accessibilityRole="header" style={s.title}>{title}</T>}
        {Boolean(subtitle) && <T style={s.subtitle}>{subtitle}</T>}
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>;
}
export function Card({ children, tone = 'white', style, ...props }: ViewProps & { tone?: 'white' | 'dark' | 'success' | 'warning' | 'blue' | 'error' }) {
  const bg = { white: c.white, dark: c.navy, success: c.success, warning: c.warning, blue: c.paleBlue, error: c.error }[tone];
  return <View {...props} style={[s.card, { backgroundColor: bg }, tone === 'white' && shadow, style]}>{children}</View>;
}
export function Button({ title, onPress, kind = 'primary', loading, disabled }: { title: string; onPress: () => void; kind?: 'primary' | 'secondary' | 'danger'; loading?: boolean; disabled?: boolean }) {
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled: disabled || loading, busy: loading }} disabled={disabled || loading} onPress={onPress} style={({ pressed }) => [s.button, { backgroundColor: disabled ? c.disabled : kind === 'secondary' ? c.paleBlue : kind === 'danger' ? c.danger : c.blue, opacity: pressed ? 0.75 : 1 }]}>
    {loading ? <ActivityIndicator color={c.white} accessibilityLabel="Chargement" /> : <T style={{ color: disabled ? c.muted : kind === 'secondary' ? c.blue : c.white, fontWeight: '600', textAlign: 'center' }}>{title}</T>}
  </Pressable>;
}
export function Field({ label, error, secret, ...props }: TextInputProps & { label: string; error?: string; secret?: boolean }) {
  const [visible, setVisible] = useState(false);
  return <View style={{ gap: 6 }}><T style={s.small}>{label}</T><View style={[s.inputWrap, error ? { borderColor: c.danger } : undefined]}><TextInput accessibilityLabel={label} placeholderTextColor={c.muted} {...props} secureTextEntry={secret && !visible} style={[s.input, props.multiline && { height: 110, textAlignVertical: 'top' }, props.style]} />{secret && <Pressable accessibilityRole="button" accessibilityLabel={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'} onPress={() => setVisible(!visible)} style={s.eye}><Icon name={visible ? 'eye-off-outline' : 'eye-outline'} color={c.navy} /></Pressable>}</View>{error ? <T accessibilityRole="alert" style={{ ...typography.small, color: c.danger }}>{error}</T> : null}</View>;
}
export function Badge({ value }: { value: string }) {
  const text: Record<string, string> = { ACTIVE: 'Active', DRAFT: 'Brouillon', AVAILABLE: 'Disponible', MAINTENANCE: 'Maintenance', NEW: 'Nouveau', IN_PROGRESS: 'En cours', RESOLVED: 'Traitée', PUBLISHED: 'Publiée' };
  const warning = ['DRAFT', 'MAINTENANCE', 'NEW', 'IN_PROGRESS'].includes(value);
  return <View style={[s.badge, { backgroundColor: warning ? c.warning : c.success }]}><T style={{ ...typography.small, color: c.text }}>{text[value] ?? value}</T></View>;
}
export function Heading({ children }: PropsWithChildren) { return <T style={typography.heading}>{children}</T>; }
export function Note({ children }: PropsWithChildren) { return <T style={s.small}>{children}</T>; }
export function Row({ children, style }: PropsWithChildren<{ style?: ViewProps['style'] }>) { return <View style={[s.row, style]}>{children}</View>; }
export function Chip({ title, selected, onPress }: { title: string; selected?: boolean; onPress: () => void }) { return <Pressable accessibilityRole="button" accessibilityState={{ selected }} onPress={onPress} style={[s.chip, { backgroundColor: selected ? c.navy : c.white }]}><T style={{ ...typography.small, color: selected ? c.white : c.muted }}>{title}</T></Pressable>; }
export function Choice({ label, value, options, onChange }: { label: string; value: string; options: { value: string; label: string }[]; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false);
  return <><T style={s.small}>{label}</T><Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => setOpen(true)} style={[s.inputWrap, { padding: 16, justifyContent: 'space-between' }]}><T style={{ flex: 1 }}>{options.find(item => item.value === value)?.label ?? 'Sélectionner'}</T><Icon name="chevron-down" size={16} /></Pressable><Modal visible={open} animationType="slide" transparent onRequestClose={() => setOpen(false)}><View style={s.modalShade}><View style={s.modalCard}><Heading>{label}</Heading><ScrollView>{options.map(item => <Pressable key={item.value} accessibilityRole="button" onPress={() => { onChange(item.value); setOpen(false); }} style={{ paddingVertical: 16 }}><T style={{ color: item.value === value ? c.blue : c.text }}>{item.label}</T></Pressable>)}</ScrollView><Button title="Fermer" kind="secondary" onPress={() => setOpen(false)} /></View></View></Modal></>;
}
export function Confirm({ visible, title, message, danger, busy, confirmTitle, cancelTitle = 'Revenir au formulaire', onCancel, onConfirm }: { visible: boolean; title: string; message: string; danger?: boolean; busy?: boolean; confirmTitle?: string; cancelTitle?: string; onCancel: () => void; onConfirm: () => void }) {
  return <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}><View style={s.modalShade}><View style={s.modalCard}><Heading>{title}</Heading><T style={{ color: c.muted }}>{message}</T><Button title={confirmTitle ?? (danger ? 'Confirmer la suppression' : 'Confirmer l’enregistrement')} kind={danger ? 'danger' : 'primary'} loading={busy} onPress={onConfirm} /><Button title={cancelTitle} kind="secondary" disabled={busy} onPress={onCancel} /></View></View></Modal>;
}
export function Empty({ title = 'Aucun résultat', message = 'Essayez une autre recherche ou réinitialisez les filtres.', action }: { title?: string; message?: string; action?: () => void }) { return <><Card tone="blue"><Icon name="search-outline" /><Heading>{title}</Heading><T style={{ color: c.muted }}>{message}</T></Card>{action && <Button title="Réinitialiser" kind="secondary" onPress={action} />}</>; }
export function ResourceState({ loading, error, offline, savedAt, reload, hasData }: { loading: boolean; error: string | null; offline: boolean; savedAt?: string | null; reload: () => void; hasData?: boolean }) {
  if (loading && !hasData) return <View accessibilityLabel="Chargement des données" style={{ gap: 12 }}>{[1, 2, 3].map(i => <Card key={i}><View style={s.skeleton} /><View style={[s.skeleton, { width: '85%' }]} /><View style={[s.skeleton, { width: '40%' }]} /></Card>)}<ActivityIndicator color={c.blue} /></View>;
  if (!error) return null;
  return <><Card tone={offline ? 'warning' : 'error'}><Icon name={offline ? 'cloud-offline-outline' : 'alert-circle-outline'} /><Heading>{offline ? 'Vous êtes hors connexion' : 'Un petit contretemps'}</Heading><T>{offline ? 'Les horaires déjà consultés restent disponibles. La Simulation GPS est suspendue.' : error}</T>{Boolean(savedAt) && <Note>Dernière synchronisation : {new Date(savedAt!).toLocaleTimeString('fr-MA')}</Note>}</Card><Button title="Réessayer la connexion" onPress={reload} /></>;
}
export const s = StyleSheet.create({
  flex: { flex: 1 }, safe: { flex: 1, backgroundColor: c.background }, page: { flexGrow: 1, padding: 24, paddingBottom: 32, gap: 12, width: '100%', maxWidth: 560, alignSelf: 'center' },
  text: { color: c.text, ...typography.body }, title: { ...typography.title, marginTop: 12, marginBottom: 4 }, subtitle: { color: c.muted, marginBottom: 4 }, small: { ...typography.small, color: c.muted },
  back: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44, marginBottom: 12, alignSelf: 'flex-start' },
  card: { borderRadius: radius.card, padding: 24, gap: 12 }, row: { flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap' },
  button: { borderRadius: radius.button, minHeight: 56, padding: 16, justifyContent: 'center', alignItems: 'center' },
  inputWrap: { borderWidth: 1, borderColor: c.border, borderRadius: radius.field, backgroundColor: c.white, flexDirection: 'row', alignItems: 'center', minHeight: 56 },
  input: { flex: 1, fontSize: 15, color: c.text, padding: 16, minHeight: 54 }, eye: { padding: 12, minHeight: 48, justifyContent: 'center' },
  badge: { borderRadius: radius.pill, paddingVertical: 6, paddingHorizontal: 18, alignSelf: 'flex-start', minWidth: 130, alignItems: 'center' },
  chip: { paddingHorizontal: 15, paddingVertical: 13, borderRadius: radius.pill, minHeight: 44 },
  modalShade: { flex: 1, backgroundColor: '#0B1F3A88', justifyContent: 'center', padding: 24 },
  modalCard: { backgroundColor: c.background, borderRadius: 24, padding: 24, gap: 16, maxHeight: '85%', maxWidth: 500, width: '100%', alignSelf: 'center' },
  skeleton: { height: 14, backgroundColor: c.disabled, width: '60%', borderRadius: 10 },
});
