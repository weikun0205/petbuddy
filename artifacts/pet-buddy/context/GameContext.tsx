import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

export type PetType =
  | "dog"
  | "cat"
  | "bird"
  | "rabbit"
  | "elephant"
  | "pig"
  | "cow"
  | "fish";
export type TaskCategory = "study" | "chores" | "exercise" | "other";
export type ResourceType = "food" | "water" | "treat" | "medicine" | "toy";

export interface Pet {
  type: PetType;
  name: string;
  hunger: number;
  happiness: number;
  health: number;
  lastUpdated: number;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  points: number;
  category: TaskCategory;
  completed: boolean;
  completedAt?: number;
}

export interface Inventory {
  food: number;
  water: number;
  treat: number;
  medicine: number;
  toy: number;
}

interface GameContextValue {
  pet: Pet | null;
  points: number;
  inventory: Inventory;
  tasks: Task[];
  loading: boolean;
  selectPet: (type: PetType, name: string) => void;
  feedPet: () => void;
  givePetWater: () => void;
  givePetTreat: () => void;
  givePetMedicine: () => void;
  playWithPet: () => void;
  completeTask: (taskId: string) => void;
  addTask: (task: Omit<Task, "id" | "completed" | "completedAt">) => void;
  deleteTask: (taskId: string) => void;
  buyItem: (item: ResourceType, cost: number) => boolean;
  resetDailyTasks: () => void;
}

const DEFAULT_TASKS: Task[] = [
  {
    id: "default1",
    title: "认真学习",
    description: "完成今天的学习任务30分钟",
    points: 10,
    category: "study",
    completed: false,
  },
  {
    id: "default2",
    title: "整理玩具",
    description: "把玩具整理好放回原位",
    points: 5,
    category: "chores",
    completed: false,
  },
  {
    id: "default3",
    title: "帮忙打扫",
    description: "帮爸爸妈妈打扫房间",
    points: 8,
    category: "chores",
    completed: false,
  },
  {
    id: "default4",
    title: "跑步锻炼",
    description: "在公园跑步或运动20分钟",
    points: 8,
    category: "exercise",
    completed: false,
  },
  {
    id: "default5",
    title: "早睡早起",
    description: "按时上床睡觉，按时起床",
    points: 6,
    category: "other",
    completed: false,
  },
  {
    id: "default6",
    title: "刷牙洗脸",
    description: "早晚认真刷牙洗脸",
    points: 4,
    category: "chores",
    completed: false,
  },
];

const STORAGE_KEY = "pet_game_v1";

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [pet, setPet] = useState<Pet | null>(null);
  const [points, setPoints] = useState(20);
  const [inventory, setInventory] = useState<Inventory>({
    food: 2,
    water: 2,
    treat: 0,
    medicine: 0,
    toy: 0,
  });
  const [tasks, setTasks] = useState<Task[]>(DEFAULT_TASKS);
  const initialized = useRef(false);

  useEffect(() => {
    async function load() {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved) {
          const state = JSON.parse(saved);
          if (state.pet) {
            const elapsed = Math.min(
              (Date.now() - state.pet.lastUpdated) / 1000 / 60,
              120
            );
            const newHunger = Math.max(0, state.pet.hunger - elapsed * 0.4);
            const newHappiness = Math.max(
              0,
              state.pet.happiness - elapsed * 0.25
            );
            const newHealth =
              newHunger < 20
                ? Math.max(0, state.pet.health - elapsed * 0.15)
                : state.pet.health;
            state.pet = {
              ...state.pet,
              hunger: newHunger,
              happiness: newHappiness,
              health: newHealth,
              lastUpdated: Date.now(),
            };
            setPet(state.pet);
          }
          if (typeof state.points === "number") setPoints(state.points);
          if (state.inventory) setInventory(state.inventory);
          if (state.tasks) setTasks(state.tasks);
        }
      } catch (_e) {
        // ignore
      } finally {
        setLoading(false);
        initialized.current = true;
      }
    }
    load();
  }, []);

  useEffect(() => {
    if (loading || !initialized.current) return;
    const state = { pet, points, inventory, tasks };
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [pet, points, inventory, tasks, loading]);

  useEffect(() => {
    if (!pet) return;
    const interval = setInterval(() => {
      setPet((prev) => {
        if (!prev) return prev;
        const newHunger = Math.max(0, prev.hunger - 0.2);
        const newHappiness = Math.max(0, prev.happiness - 0.125);
        const newHealth =
          newHunger < 20
            ? Math.max(0, prev.health - 0.075)
            : prev.health;
        return {
          ...prev,
          hunger: newHunger,
          happiness: newHappiness,
          health: newHealth,
          lastUpdated: Date.now(),
        };
      });
    }, 30000);
    return () => clearInterval(interval);
  }, [!!pet]);

  const selectPet = useCallback((type: PetType, name: string) => {
    setPet({
      type,
      name,
      hunger: 80,
      happiness: 80,
      health: 100,
      lastUpdated: Date.now(),
    });
  }, []);

  const feedPet = useCallback(() => {
    setInventory((prev) => {
      if (prev.food <= 0) return prev;
      setPet((p) =>
        p ? { ...p, hunger: Math.min(100, p.hunger + 30) } : p
      );
      return { ...prev, food: prev.food - 1 };
    });
  }, []);

  const givePetWater = useCallback(() => {
    setInventory((prev) => {
      if (prev.water <= 0) return prev;
      setPet((p) =>
        p ? { ...p, hunger: Math.min(100, p.hunger + 15) } : p
      );
      return { ...prev, water: prev.water - 1 };
    });
  }, []);

  const givePetTreat = useCallback(() => {
    setInventory((prev) => {
      if (prev.treat <= 0) return prev;
      setPet((p) =>
        p ? { ...p, happiness: Math.min(100, p.happiness + 25) } : p
      );
      return { ...prev, treat: prev.treat - 1 };
    });
  }, []);

  const givePetMedicine = useCallback(() => {
    setInventory((prev) => {
      if (prev.medicine <= 0) return prev;
      setPet((p) =>
        p ? { ...p, health: Math.min(100, p.health + 20) } : p
      );
      return { ...prev, medicine: prev.medicine - 1 };
    });
  }, []);

  const playWithPet = useCallback(() => {
    setInventory((prev) => {
      if (prev.toy <= 0) return prev;
      setPet((p) =>
        p ? { ...p, happiness: Math.min(100, p.happiness + 20) } : p
      );
      return { ...prev, toy: prev.toy - 1 };
    });
  }, []);

  const completeTask = useCallback((taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId && !t.completed) {
          setPoints((p) => p + t.points);
          return { ...t, completed: true, completedAt: Date.now() };
        }
        return t;
      })
    );
  }, []);

  const addTask = useCallback(
    (task: Omit<Task, "id" | "completed" | "completedAt">) => {
      const id =
        Date.now().toString() + Math.random().toString(36).substr(2, 9);
      setTasks((prev) => [...prev, { ...task, id, completed: false }]);
    },
    []
  );

  const deleteTask = useCallback((taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  }, []);

  const buyItem = useCallback(
    (item: ResourceType, cost: number): boolean => {
      let success = false;
      setPoints((p) => {
        if (p < cost) return p;
        success = true;
        setInventory((inv) => ({ ...inv, [item]: inv[item] + 1 }));
        return p - cost;
      });
      return success;
    },
    []
  );

  const resetDailyTasks = useCallback(() => {
    setTasks((prev) =>
      prev.map((t) => ({ ...t, completed: false, completedAt: undefined }))
    );
  }, []);

  return (
    <GameContext.Provider
      value={{
        pet,
        points,
        inventory,
        tasks,
        loading,
        selectPet,
        feedPet,
        givePetWater,
        givePetTreat,
        givePetMedicine,
        playWithPet,
        completeTask,
        addTask,
        deleteTask,
        buyItem,
        resetDailyTasks,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used within GameProvider");
  return ctx;
}
