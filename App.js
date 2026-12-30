import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Modal,
  Share,
} from 'react-native';

const VALVE_TEMPLATES = {
  mv: [
    { label: 'Норма', text: 'Створки тонкие, подвижные. Регургитация I ст.' },
    { label: 'Пролапс МК', text: 'Пролабирование передней створки МК до 4 мм. Регургитация I-II ст.' },
    { label: 'Недостаточность II ст.', text: 'Створки уплотнены, смыкание неполное. Регургитация II ст.' },
    { label: 'Стеноз / Кальциноз', text: 'Створки утолщены, кальцинированы, раскрытие ограничено.' },
  ],
  av: [
    { label: 'Норма', text: 'Трехстворчатый, створки тонкие, раскрытие полное. Регургитация 0 ст.' },
    { label: 'Двустворчатый АК', text: 'Аортальный клапан двустворчатый, уплотнен. Регургитация I ст.' },
    { label: 'Кальциноз', text: 'Створки уплотнены, с включениями кальция. Регургитация 0-I ст.' },
    { label: 'Аортальный стеноз', text: 'Створки кальцинированы, раскрытие ограничено, ускорение кровотока.' },
    { label: 'Недостаточность II ст.', text: 'Диастолическое несмыкание створок. Аортальная регургитация II ст.' },
  ],
  tv: [
    { label: 'Норма', text: 'Створки не изменены, подвижные. Регургитация I ст.' },
    { label: 'Недостаточность II ст.', text: 'Дилатация кольца ТК. Трикуспидальная регургитация II ст.' },
    { label: 'Недостаточность III ст.', text: 'Выраженное несмыкание створок. Регургитация III ст.' },
  ],
  pv: [
    { label: 'Норма', text: 'Створки не изменены. Регургитация 0-I ст.' },
    { label: 'Регургитация II ст.', text: 'Створки уплотнены. Пульмональная регургитация II ст.' },
    { label: 'Признаки ЛГ', text: 'Ускорение пика в ВТПЖ. Признаки легочной гипертензии.' },
  ],
};

const CONCLUSION_PRESETS = [
  'Камеры сердца не расширены, систолическая функция ЛЖ сохранена.',
  'Концентрическая гипертрофия миокарда ЛЖ.',
  'Эксцентрическая гипертрофия миокарда ЛЖ.',
  'Дилатация левых отделов сердца.',
  'Дилатация всех камер сердца со снижением ФВ ЛЖ.',
  'Диастолическая дисфункция ЛЖ по 1 типу.',
  'Зоны гипокинеза / акинеза миокарда ЛЖ.',
  'Склеротические изменения аорты и клапанов.',
  'Эхо-признаки легочной гипертензии.',
  'Небольшой выпот в перикарде без признаков тампонады.',
];

export default function App() {
  const [normModalVisible, setNormModalVisible] = useState(false);
  const [patientName, setPatientName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('М');
  const [doctorName, setDoctorName] = useState('');
  const [weight, setWeight] = useState('75');
  const [height, setHeight] = useState('175');

  const [aorta, setAorta] = useState('32');
  const [la, setLa] = useState('35');
  const [edd, setEdd] = useState('48');
  const [esd, setEsd] = useState('31');
  const [ivs, setIvs] = useState('9');
  const [pw, setPw] = useState('9');
  const [rv, setRv] = useState('26');
  const [ra, setRa] = useState('34');
  const [spap, setSpap] = useState('24');

  const [mvStatus, setMvStatus] = useState(VALVE_TEMPLATES.mv[0].text);
  const [avStatus, setAvStatus] = useState(VALVE_TEMPLATES.av[0].text);
  const [tvStatus, setTvStatus] = useState(VALVE_TEMPLATES.tv[0].text);
  const [pvStatus, setPvStatus] = useState(VALVE_TEMPLATES.pv[0].text);
  const [pericardium, setPericardium] = useState('Листки перикарда не утолщены, выпота нет.');
  const [customConclusion, setCustomConclusion] = useState('');
  const [protocolText, setProtocolText] = useState('');
    const w = parseFloat(weight) || 0;
  const h = parseFloat(height) || 0;
  const lvidD = (parseFloat(edd) || 0) / 10;
  const lvidS = (parseFloat(esd) || 0) / 10;
  const ivsCm = (parseFloat(ivs) || 0) / 10;
  const pwCm = (parseFloat(pw) || 0) / 10;

  const bsa = w > 0 && h > 0 ? Math.sqrt((h * w) / 3600) : 0;
  const edv = lvidD > 0 ? (7 / (2.4 + lvidD)) * Math.pow(lvidD, 3) : 0;
  const esv = lvidS > 0 ? (7 / (2.4 + lvidS)) * Math.pow(lvidS, 3) : 0;
  const ef = edv > 0 ? ((edv - esv) / edv) * 100 : 0;
  const lvm = lvidD > 0 ? 0.8 * (1.04 * (Math.pow(lvidD + ivsCm + pwCm, 3) - Math.pow(lvidD, 3))) + 0.6 : 0;
  const lvmi = bsa > 0 ? lvm / bsa : 0;
  const lvmiLimit = gender === 'М' ? 115 : 95;
  const eddLimit = gender === 'М' ? 56 : 52;

  const addPreset = (item) => {
    setCustomConclusion((prev) => (prev ? `${prev}\n• ${item}` : `• ${item}`));
  };

  const generateAuto = () => {
    const res = [];
    if (parseFloat(la) > 40 || parseFloat(ra) > 40 || parseFloat(rv) > 30 || parseFloat(edd) > eddLimit) {
      res.push('Дилатация полостей сердца.');
    } else {
      res.push('Полости сердца не расширены.');
    }
    if (lvmi > lvmiLimit || parseFloat(ivs) >= 12 || parseFloat(pw) >= 12) {
      res.push(`Признаки гипертрофии миокарда ЛЖ (ИММЛЖ ${lvmi.toFixed(0)} г/м²).`);
    } else {
      res.push('Толщина стенок миокарда в пределах нормы.');
    }
    if (ef >= 52) {
      res.push(`Систолическая функция ЛЖ сохранена (ФВ ${ef.toFixed(0)}%).`);
    } else {
      res.push(`Снижение систолической функции ЛЖ (ФВ ${ef.toFixed(0)}%).`);
    }
    if (parseFloat(spap) > 35) {
      res.push(`Признаки легочной гипертензии (СДЛА ${spap} мм рт.ст.).`);
    }
    setCustomConclusion(res.map((r) => `• ${r}`).join('\n'));
  };

  const buildProtocol = () => {
    const today = new Date().toLocaleDateString('ru-RU');
    const finalConc = customConclusion.trim() || '• Патологических изменений не выявлено.';
    const text = [
      'ПРОТОКОЛ ЭХОКАРДИОГРАФИИ (ЭхоКГ)',
      `Дата: ${today}`,
      `Пациент: ${patientName || 'Не указано'} (${gender}, ${age ? age + ' лет' : 'возраст не указан'})`,
      `Рост: ${height} см | Вес: ${weight} кг | ППТ: ${bsa.toFixed(2)} м²`,
      '',
      '1. АОРТА И ПРЕДСЕРДИЯ:',
      `• Корень аорты: ${aorta} мм [Норма: 20–38 мм]`,
      `• Левое предсердие: ${la} мм [Норма: до 40 мм]`,
      `• Правое предсердие: ${ra} мм [Норма: до 40 мм]`,
      '',
      '2. ЛЕВЫЙ ЖЕЛУДОЧЕК (ЛЖ):',
      `• КДР: ${edd} мм [до ${eddLimit} мм] | КСР: ${esd} мм [до 38 мм]`,
      `• КДО: ${edv.toFixed(0)} мл | КСО: ${esv.toFixed(0)} мл`,
      `• Фракция выброса (Teichholz): ${ef.toFixed(1)}% [Норма: ≥ 52%]`,
      `• МЖП: ${ivs} мм | ЗСЛЖ: ${pw} мм [Норма: 6–11 мм]`,
      `• ММЛЖ: ${lvm.toFixed(0)} г | ИММЛЖ: ${lvmi.toFixed(1)} г/м² [до ${lvmiLimit} г/м²]`,
      '',
      '3. ПРАВЫЕ ОТДЕЛЫ И ЛЕГОЧНАЯ АРТЕРИЯ:',
      `• ПЗР ПЖ: ${rv} мм [Норма: до 30 мм]`,
      `• Расчетное СДЛА: ${spap} мм рт.ст. [Норма: до 35 мм рт.ст.]`,
      '',
      '4. КЛАПАННЫЙ АППАРАТ:',
      `• Митральный клапан: ${mvStatus}`,
      `• Аортальный клапан: ${avStatus}`,
      `• Трикуспидальный клапан: ${tvStatus}`,
      `• Клапан легочной артерии: ${pvStatus}`,
      '',
      '5. ПЕРИКАРД:',
      `• ${pericardium}`,
      '',
      'ЗАКЛЮЧЕНИЕ:',
      finalConc,
      '',
      `Врач: ${doctorName || '____________________'}`,
      '*Протокол не является диагнозом и требует консультации лечащего врача.',
    ].join('\n');
    setProtocolText(text);
  };

  const shareText = async () => {
    if (protocolText) {
      await Share.share({ message: protocolText });
    }
  };
    const renderRow = (label, val, setVal, norm, alert) => (
    <View style={styles.metricRow}>
      <View style={styles.metricInfo}>
        <Text style={styles.metricLabel}>{label}</Text>
        <Text style={styles.normBadge}>Норма: {norm}</Text>
      </View>
      <TextInput
        style={[styles.metricInput, alert && styles.metricInputAlert]}
        keyboardType="numeric"
        value={val}
        onChangeText={setVal}
      />
    </View>
  );

  const renderValve = (title, val, setVal, list) => (
    <View style={styles.valveBlock}>
      <Text style={styles.label}>{title}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
        {list.map((item, idx) => (
          <TouchableOpacity key={idx} style={styles.chip} onPress={() => setVal(item.text)}>
            <Text style={styles.chipText}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <TextInput style={[styles.input, { minHeight: 50 }]} multiline value={val} onChangeText={setVal} />
    </View>
  );

  return (
    <View style={styles.screen}>
      <View style={styles.topBar}>
        <Text style={styles.header}>ЭхоКГ Протокол</Text>
        <TouchableOpacity style={styles.normButton} onPress={() => setNormModalVisible(true)}>
          <Text style={styles.normButtonText}>Нормография</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>1. Пациент и антропометрия</Text>
          <Text style={styles.label}>ФИО пациента</Text>
          <TextInput style={styles.input} placeholder="Иванов И.И." value={patientName} onChangeText={setPatientName} />
          <View style={[styles.row, { marginTop: 8 }]}>
            <View style={styles.inputBox}>
              <Text style={styles.label}>Возраст</Text>
              <TextInput style={styles.input} keyboardType="numeric" value={age} onChangeText={setAge} />
            </View>
            <View style={styles.inputBox}>
              <Text style={styles.label}>Пол</Text>
              <View style={styles.genderRow}>
                <TouchableOpacity
                  style={[styles.genderBtn, gender === 'М' && styles.genderBtnActive]}
                  onPress={() => setGender('М')}
                >
                  <Text style={[styles.genderText, gender === 'М' && styles.genderTextActive]}>Муж</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.genderBtn, gender === 'Ж' && styles.genderBtnActive]}
                  onPress={() => setGender('Ж')}
                >
                  <Text style={[styles.genderText, gender === 'Ж' && styles.genderTextActive]}>Жен</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
          <View style={styles.row}>
            <View style={styles.inputBox}>
              <Text style={styles.label}>Рост (см)</Text>
              <TextInput style={styles.input} keyboardType="numeric" value={height} onChangeText={setHeight} />
            </View>
            <View style={styles.inputBox}>
              <Text style={styles.label}>Вес (кг)</Text>
              <TextInput style={styles.input} keyboardType="numeric" value={weight} onChangeText={setWeight} />
            </View>
          </View>
          <Text style={styles.bsaLine}>ППТ: {bsa.toFixed(2)} м²</Text>
        </View>
                <View style={styles.card}>
          <Text style={styles.sectionTitle}>2. Морфометрия (мм) с нормографией</Text>
          {renderRow('Корень аорты', aorta, setAorta, '20–38 мм', parseFloat(aorta) > 38)}
          {renderRow('Левое предсердие', la, setLa, 'до 40 мм', parseFloat(la) > 40)}
          {renderRow('КДР ЛЖ', edd, setEdd, `до ${eddLimit} мм`, parseFloat(edd) > eddLimit)}
          {renderRow('КСР ЛЖ', esd, setEsd, 'до 38 мм', parseFloat(esd) > 38)}
          {renderRow('МЖП', ivs, setIvs, '6–11 мм', parseFloat(ivs) >= 12)}
          {renderRow('ЗСЛЖ', pw, setPw, '6–11 мм', parseFloat(pw) >= 12)}
          {renderRow('ПЗР ПЖ', rv, setRv, 'до 30 мм', parseFloat(rv) > 30)}
          {renderRow('Правое предсердие', ra, setRa, 'до 40 мм', parseFloat(ra) > 40)}
          {renderRow('СДЛА (мм рт.ст.)', spap, setSpap, 'до 35 мм рт.ст.', parseFloat(spap) > 35)}

          <View style={styles.calcBox}>
            <Text style={styles.calcTitle}>Авторасчет (Teichholz / ASE):</Text>
            <Text style={styles.calcItem}>КДО: {edv.toFixed(0)} мл | КСО: {esv.toFixed(0)} мл</Text>
            <Text style={styles.calcItem}>Фракция выброса (ФВ): {ef.toFixed(1)}% (норма ≥ 52%)</Text>
            <Text style={styles.calcItem}>ММЛЖ: {lvm.toFixed(0)} г | ИММЛЖ: {lvmi.toFixed(1)} г/м² (до {lvmiLimit})</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>3. Клапанный аппарат (шаблоны)</Text>
          {renderValve('Митральный клапан', mvStatus, setMvStatus, VALVE_TEMPLATES.mv)}
          {renderValve('Аортальный клапан', avStatus, setAvStatus, VALVE_TEMPLATES.av)}
          {renderValve('Трикуспидальный клапан', tvStatus, setTvStatus, VALVE_TEMPLATES.tv)}
          {renderValve('Клапан легочной артерии', pvStatus, setPvStatus, VALVE_TEMPLATES.pv)}
          <Text style={styles.label}>Перикард</Text>
          <TextInput style={styles.input} value={pericardium} onChangeText={setPericardium} />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>4. Конструктор заключения</Text>
          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.autoBtn} onPress={generateAuto}>
              <Text style={styles.autoBtnText}>Автозаключение</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.clearBtn} onPress={() => setCustomConclusion('')}>
              <Text style={styles.clearBtnText}>Очистить</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
            {CONCLUSION_PRESETS.map((p, i) => (
              <TouchableOpacity key={i} style={styles.presetChip} onPress={() => addPreset(p)}>
                <Text style={styles.presetChipText}>+ {p}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <TextInput
            style={[styles.input, { minHeight: 80, textAlignVertical: 'top' }]}
            multiline
            placeholder="Нажмите Автозаключение или выберите шаблоны..."
            value={customConclusion}
            onChangeText={setCustomConclusion}
          />
          <Text style={[styles.label, { marginTop: 8 }]}>ФИО врача</Text>
          <TextInput style={styles.input} placeholder="Врач УЗД..." value={doctorName} onChangeText={setDoctorName} />
        </View>

        <TouchableOpacity style={styles.mainButton} onPress={buildProtocol}>
          <Text style={styles.mainButtonText}>Сформировать протокол</Text>
        </TouchableOpacity>

        {protocolText ? (
          <View style={styles.resultCard}>
            <Text style={styles.resultTitle}>Готовый протокол для пациента:</Text>
            <Text style={styles.resultText} selectable>{protocolText}</Text>
            <TouchableOpacity style={styles.shareButton} onPress={shareText}>
              <Text style={styles.shareButtonText}>Отправить / Печать</Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </ScrollView>

      <Modal visible={normModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Нормография ЭхоКГ (ASE/EACVI)</Text>
            <ScrollView style={styles.modalScroll}>
              <Text style={styles.normLine}>• КДР ЛЖ: Муж 42–56 мм | Жен 38–52 мм</Text>
              <Text style={styles.normLine}>• КСР ЛЖ: Муж 25–40 мм | Жен 22–35 мм</Text>
              <Text style={styles.normLine}>• МЖП и ЗСЛЖ: 6–11 мм (≥12 мм — ГЛЖ)</Text>
              <Text style={styles.normLine}>• ФВ ЛЖ: ≥ 52% (норма)</Text>
              <Text style={styles.normLine}>• ИММЛЖ: Муж до 115 г/м² | Жен до 95 г/м²</Text>
              <Text style={styles.normLine}>• ЛП и ПП: до 40 мм | Корень аорты: 20–38 мм</Text>
              <Text style={styles.normLine}>• ПЗР ПЖ: до 30 мм | СДЛА: до 35 мм рт.ст.</Text>
            </ScrollView>
            <TouchableOpacity style={styles.closeModalBtn} onPress={() => setNormModalVisible(false)}>
              <Text style={styles.closeModalText}>Закрыть</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F0F4F8' },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 44, paddingBottom: 12, paddingHorizontal: 16, backgroundColor: '#1E3A8A' },
  header: { fontSize: 20, fontWeight: 'bold', color: '#FFFFFF' },
  normButton: { backgroundColor: '#3B82F6', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 8 },
  normButtonText: { color: '#FFF', fontWeight: '600', fontSize: 13 },
  container: { flex: 1, padding: 14 },
  card: { backgroundColor: '#FFF', borderRadius: 12, padding: 14, marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1E3A8A', marginBottom: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  inputBox: { width: '48%' },
  label: { fontSize: 13, color: '#334E68', marginBottom: 4, fontWeight: '600' },
  input: { borderWidth: 1, borderColor: '#BCCCDC', borderRadius: 8, padding: 9, fontSize: 14, backgroundColor: '#F8FAFC', color: '#102A43' },
  genderRow: { flexDirection: 'row', justifyContent: 'space-between' },
  genderBtn: { width: '48%', padding: 9, borderRadius: 8, borderWidth: 1, borderColor: '#BCCCDC', alignItems: 'center', backgroundColor: '#F8FAFC' },
  genderBtnActive: { backgroundColor: '#1D4ED8', borderColor: '#1D4ED8' },
  genderText: { fontSize: 14, color: '#486581', fontWeight: '600' },
  genderTextActive: { color: '#FFF' },
  bsaLine: { fontSize: 13, fontWeight: '600', color: '#047857', marginTop: 4 },
  metricRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#F0F4F8' },
  metricInfo: { flex: 1, paddingRight: 8 },
  metricLabel: { fontSize: 14, fontWeight: '600', color: '#102A43' },
  normBadge: { fontSize: 12, color: '#627D98', marginTop: 2 },
  metricInput: { width: 78, borderWidth: 1, borderColor: '#BCCCDC', borderRadius: 8, padding: 8, fontSize: 15, textAlign: 'center', backgroundColor: '#F8FAFC', fontWeight: 'bold', color: '#102A43' },
  metricInputAlert: { borderColor: '#DC2626', backgroundColor: '#FEF2F2', color: '#B91C1C' },
  calcBox: { backgroundColor: '#EFF6FF', borderRadius: 8, padding: 10, marginTop: 10, borderWidth: 1, borderColor: '#BFDBFE' },
  calcTitle: { fontSize: 13, fontWeight: '700', color: '#1E40AF', marginBottom: 4 },
  calcItem: { fontSize: 13, color: '#1E3A8A', marginTop: 2 },
  valveBlock: { marginBottom: 12 },
  chipScroll: { flexDirection: 'row', marginBottom: 6 },
  chip: { backgroundColor: '#E0E7FF', paddingVertical: 5, paddingHorizontal: 10, borderRadius: 16, marginRight: 6 },
  chipText: { fontSize: 12, color: '#1E3A8A', fontWeight: '600' },
  actionRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  autoBtn: { backgroundColor: '#2563EB', padding: 9, borderRadius: 8, flex: 1, marginRight: 8, alignItems: 'center' },
  autoBtnText: { color: '#FFF', fontSize: 13, fontWeight: 'bold' },
  clearBtn: { backgroundColor: '#E2E8F0', padding: 9, borderRadius: 8, paddingHorizontal: 14, alignItems: 'center' },
  clearBtnText: { color: '#334155', fontSize: 13, fontWeight: '600' },
  presetChip: { backgroundColor: '#ECFDF5', borderWidth: 1, borderColor: '#A7F3D0', paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8, marginRight: 8 },
  presetChipText: { fontSize: 12, color: '#065F46', fontWeight: '500' },
  mainButton: { backgroundColor: '#1D4ED8', padding: 16, borderRadius: 10, alignItems: 'center', marginVertical: 6 },
  mainButtonText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  resultCard: { backgroundColor: '#FFF', borderRadius: 12, padding: 14, marginTop: 8, marginBottom: 40, borderWidth: 1, borderColor: '#93C5FD' },
  resultTitle: { fontSize: 15, fontWeight: 'bold', color: '#1E3A8A', marginBottom: 8 },
  resultText: { fontSize: 12, color: '#102A43', lineHeight: 18, fontFamily: 'monospace' },
  shareButton: { backgroundColor: '#059669', padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 12 },
  shareButtonText: { color: '#FFF', fontSize: 15, fontWeight: 'bold' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 16 },
  modalCard: { backgroundColor: '#FFF', borderRadius: 14, padding: 16, maxHeight: '80%' },
  modalTitle: { fontSize: 17, fontWeight: 'bold', color: '#1E3A8A', marginBottom: 10 },
  modalScroll: { marginBottom: 12 },
  normLine: { fontSize: 13, color: '#334155', lineHeight: 20 },
  closeModalBtn: { backgroundColor: '#1D4ED8', padding: 12, borderRadius: 8, alignItems: 'center' },
  closeModalText: { color: '#FFF', fontWeight: 'bold', fontSize: 14 },
});
