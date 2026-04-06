import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, Alert, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { userApi } from '../../api/user.api';
import { AppInput } from '../../components/common/AppInput';
import { AppButton } from '../../components/common/AppButton';
import { colors, spacing, typography } from '../../constants/theme';

interface Contact { _id: string; name: string; phone: string; relationship: string; }

export function EmergencyContactsScreen() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', relationship: '' });
  const [isLoading, setIsLoading] = useState(false);

  const load = async () => {
    try {
      const data = await userApi.getEmergencyContacts();
      setContacts(data as Contact[]);
    } catch {}
  };

  useEffect(() => { void load(); }, []);

  const add = async () => {
    if (!form.name || !form.phone || !form.relationship) {
      Alert.alert('Error', 'Please fill all fields.'); return;
    }
    setIsLoading(true);
    try {
      await userApi.addEmergencyContact(form);
      setShowModal(false);
      setForm({ name: '', phone: '', relationship: '' });
      void load();
    } catch (err: unknown) {
      Alert.alert('Error', (err as { response?: { data?: { message?: string } } }).response?.data?.message ?? 'Failed');
    } finally {
      setIsLoading(false);
    }
  };

  const remove = (contactId: string) => {
    Alert.alert('Delete', 'Remove this emergency contact?', [
      { text: 'Cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        await userApi.deleteEmergencyContact(contactId);
        void load();
      }},
    ]);
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={contacts}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={styles.info}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.detail}>{item.relationship} · {item.phone}</Text>
            </View>
            <TouchableOpacity onPress={() => remove(item._id)}>
              <Ionicons name="trash-outline" size={20} color={colors.error} />
            </TouchableOpacity>
          </View>
        )}
        ListFooterComponent={
          <AppButton title="+ Add Contact" variant="outline" onPress={() => setShowModal(true)} style={styles.addBtn} />
        }
      />

      <Modal visible={showModal} animationType="slide" presentationStyle="formSheet">
        <ScrollView contentContainerStyle={styles.modal}>
          <Text style={styles.modalTitle}>Add Emergency Contact</Text>
          <AppInput label="Name" value={form.name} onChangeText={(v) => setForm(f => ({ ...f, name: v }))} placeholder="Jane Doe" />
          <AppInput label="Phone" value={form.phone} onChangeText={(v) => setForm(f => ({ ...f, phone: v }))} keyboardType="phone-pad" placeholder="+1 555 000 0000" />
          <AppInput label="Relationship" value={form.relationship} onChangeText={(v) => setForm(f => ({ ...f, relationship: v }))} placeholder="Parent, Spouse, Friend..." />
          <AppButton title="Save" onPress={add} isLoading={isLoading} size="lg" style={{ marginBottom: spacing.sm }} />
          <AppButton title="Cancel" variant="ghost" onPress={() => setShowModal(false)} />
        </ScrollView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  row: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.divider, backgroundColor: colors.surface },
  info: { flex: 1 },
  name: { fontSize: typography.fontSizes.md, fontWeight: typography.fontWeights.semibold, color: colors.text.primary },
  detail: { fontSize: typography.fontSizes.sm, color: colors.text.secondary, marginTop: 2 },
  addBtn: { margin: spacing.lg },
  modal: { padding: spacing.lg, paddingTop: spacing.xxl },
  modalTitle: { fontSize: typography.fontSizes.xl, fontWeight: typography.fontWeights.bold, marginBottom: spacing.xl, color: colors.text.primary },
});
