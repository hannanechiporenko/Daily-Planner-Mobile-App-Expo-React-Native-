// app/(tabs)/index.tsx
import React, { useRef, useState, useEffect } from "react";
import {
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Keyboard,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import CompletedBanner from "./CompletedBanner"; // импортируем компонент

type Task = { text: string; done: boolean };

const todayISO = () => new Date().toISOString().split("T")[0];

const formatLabel = (isoDate: string) => {
  const d = new Date(isoDate);
  const day = d.getDate();
  return `${day}`;
};

export default function Index() {
  const [selectedDate, setSelectedDate] = useState<string>(todayISO());
  const [dailyTasks, setDailyTasks] = useState<Record<string, Task[]>>({
    [todayISO()]: [
      { text: "Walk the dog 07:00", done: false },
      { text: "Walk the dog 18:00", done: false },
    ],
  });
  const [newTask, setNewTask] = useState("");
  const [showDates, setShowDates] = useState(false);

  // анимация панели
  const translateY = useRef(new Animated.Value(-150)).current;

  // недельные даты
  const [weekStart, setWeekStart] = useState(todayISO());

  const getWeekDates = (startIso: string) => {
    const base = new Date(startIso);
    const arr: string[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      arr.push(d.toISOString().split("T")[0]);
    }
    return arr;
  };

  const weekDates = getWeekDates(weekStart);

  const toggleDates = () => {
    const next = !showDates;
    setShowDates(next);
    Animated.timing(translateY, {
      toValue: next ? 0 : -200,
      duration: 260,
      useNativeDriver: true,
    }).start();
  };

  const selectDate = (iso: string) => {
    setSelectedDate(iso);
    Animated.timing(translateY, {
      toValue: -200,
      duration: 220,
      useNativeDriver: true,
    }).start(() => setShowDates(false));
  };

  const addTask = () => {
    if (!newTask.trim()) return;
    const updated = {
      ...dailyTasks,
      [selectedDate]: [...(dailyTasks[selectedDate] || []), { text: newTask.trim(), done: false }],
    };
    setDailyTasks(updated);
    setNewTask("");
    Keyboard.dismiss();
  };

  const toggleTask = (index: number) => {
    const list = [...(dailyTasks[selectedDate] || [])];
    if (!list[index]) return;
    list[index].done = !list[index].done;
    setDailyTasks({ ...dailyTasks, [selectedDate]: list });
  };

  const shiftWeek = (shift: number) => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + shift * 7);
    setWeekStart(d.toISOString().split("T")[0]);
  };

  const tasks = dailyTasks[selectedDate] || [];
  const allDone = tasks.length > 0 && tasks.every(t => t.done);
  return (
    <View style={styles.root}>
      <LinearGradient
        colors={["#8f13c0", "#db33bfff", "#f395e8ff"]}
        style={StyleSheet.absoluteFill}
      />

      <Text style={styles.bigLabel}>TO-DO LIST</Text>

      {/* Верхняя строка */}
      <View style={styles.topRow}>
        <Text style={styles.headerTitle}>
          Pläne {new Date(selectedDate).getDate()}-
          {new Date(selectedDate).getMonth() + 1}-
          {new Date(selectedDate).getFullYear()}
        </Text>

        <TouchableOpacity onPress={toggleDates} style={styles.menuButton}>
          <Text style={styles.menuText}>⋮</Text>
        </TouchableOpacity>
      </View>

      {/* Панель дат */}
      <Animated.View
        pointerEvents={showDates ? "auto" : "none"}
        style={[styles.datesContainer, { transform: [{ translateY }] }]}
      >
        <View style={styles.weekRow}>
          <TouchableOpacity onPress={() => shiftWeek(-1)} style={styles.arrowBtn}>
            <Text style={styles.arrowText}>◀</Text>
          </TouchableOpacity>

          <View style={{ flexDirection: "row", overflow: "hidden" }}>
            {weekDates.map((iso, index) => {
              const label = formatLabel(iso);
              const isSelected = iso === selectedDate;
              const isToday = iso === todayISO();

              const slideAnim = useRef(new Animated.Value(50)).current;
              const opacityAnim = useRef(new Animated.Value(0)).current;

              useEffect(() => {
                if (showDates) {
                  Animated.sequence([
                    Animated.delay(index * 80),
                    Animated.parallel([
                      Animated.timing(slideAnim, {
                        toValue: 0,
                        duration: 250,
                        useNativeDriver: true,
                      }),
                      Animated.timing(opacityAnim, {
                        toValue: 1,
                        duration: 250,
                        useNativeDriver: true,
                      }),
                    ]),
                  ]).start();
                } else {
                  slideAnim.setValue(50);
                  opacityAnim.setValue(0);
                }
              }, [showDates]);

              return (
                <Animated.View
                  key={iso}
                  style={{
                    transform: [{ translateX: slideAnim }],
                    opacity: opacityAnim,
                    marginHorizontal: 5,
                  }}
                >
                  <TouchableOpacity
                    onPress={() => selectDate(iso)}
                    style={[styles.dateItem, isSelected && styles.dateItemSelected]}
                  >
                    <Text style={[styles.dateText, isToday && styles.dateToday]}>{label}</Text>
                  </TouchableOpacity>
                </Animated.View>
              );
            })}
          </View>

          <TouchableOpacity onPress={() => shiftWeek(1)} style={styles.arrowBtn}>
            <Text style={styles.arrowText}>▶</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
 

 {/* anim */}

    {/* Баннер успешного завершения 
        <SimpleBanner show={allDone} />  */}

  <CompletedBanner allDone={allDone} />

 {/* anim */}
      {/* Список задач */}
      <ScrollView style={styles.list} contentContainerStyle={{ paddingBottom: 20 }}>
        {tasks.length === 0 && (
          <Text style={styles.emptyText}>Es sind keine Aufgaben vorhanden. Füge eine neue Aufgabe hinzu..</Text>
        )}

        {tasks.map((t, idx) => (
          <TouchableOpacity key={idx} style={styles.taskRow} onPress={() => toggleTask(idx)}>
            <Text style={[styles.taskText, t.done && styles.taskTextDone]} numberOfLines={1}>
              {t.text}
            </Text>

            <TouchableOpacity onPress={() => toggleTask(idx)} activeOpacity={0.7} style={styles.boxWrap}>
              <View style={[styles.box, t.done && styles.boxDone]} />
            </TouchableOpacity>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Добавление задачи */}
      <View style={styles.addRow}>
        <TextInput
          placeholder="Aufgabe hinzufügen..."
          placeholderTextColor="#aaa"
          value={newTask}
          onChangeText={setNewTask}
          style={styles.input}
        />
        <TouchableOpacity onPress={addTask} style={styles.addBtn}>
          <Text style={styles.addBtnText}>Add</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#8f13c0ff", paddingTop: 80, paddingHorizontal: 16 },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 8 },
  headerTitle: { color: "#fff", fontSize: 22, fontWeight: "600" },
  menuButton: { padding: 6, borderRadius: 8 },
  menuText: { color: "#fff", fontSize: 28, lineHeight: 28 },
  datesContainer: { position: "absolute", left: 0, right: 0, top: 5, zIndex: 30, paddingHorizontal: 8 },
  weekRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", paddingVertical: 12 },
  arrowBtn: { padding: 10 },
  arrowText: { fontSize: 28, color: "#fff", fontWeight: "800" },
  dateItem: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, backgroundColor: "#f9f7f7ff", minWidth: 56, alignItems: "center", justifyContent: "center" },
  dateItemSelected: { borderWidth: 2, borderColor: "#fff", backgroundColor: "#f9fbfbff" },
  dateText: { color: "#a21b1bff", fontSize: 16 },
  dateToday: { color: "red", fontWeight: "700" },
  list: { flex: 1 },
  emptyText: { color: "#d4d0e2ff", textAlign: "center", marginTop: 20 },
  taskRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#54d85aff", paddingVertical: 12, paddingHorizontal: 14, borderRadius: 10, marginBottom: 8 },
  taskText: { color: "#fff", fontSize: 16, flex: 1, marginRight: 12 },
  taskTextDone: { textDecorationLine: "line-through", color: "#f4f8f4ff" },
  boxWrap: { paddingLeft: 6 },
  box: { width: 24, height: 24, borderWidth: 2, borderColor: "#fff", borderRadius: 4, backgroundColor: "transparent" },
  boxDone: { backgroundColor: "#0b44a7ff", borderColor: "#1255c9ff" },
  addRow: { flexDirection: "row", alignItems: "center", paddingVertical: 10, gap: 8 },
  input: { flex: 1, backgroundColor: "#fcfafaff", color: "#131212ff", paddingHorizontal: 12, paddingVertical: 10, borderRadius: 8, borderWidth: 1, borderColor: "#f5f5f5ff" },
  addBtn: { backgroundColor: "#ce0996ff", paddingHorizontal: 14, paddingVertical: 10, borderRadius: 8, marginLeft: 8 },
  addBtnText: { color: "#fff", fontWeight: "600" },
  bigLabel: { position: "absolute", top: 0, right: 40, fontSize: 50, color: "rgba(245, 149, 197, 0.2)", fontWeight: "900", zIndex: 1 },
});
