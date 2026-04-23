import { useEffect, useMemo, useState } from "react";
import { auth, db } from "./firebase";
import logo from "./assets/logo.png";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "firebase/auth";
import { ref, push, onValue, remove } from "firebase/database";
import {
  ClipboardList,
  PieChart as PieChartIcon,
  User,
  Plus,
  ArrowLeft,
  Briefcase,
  BookOpen,
  Bus,
  Dumbbell,
  Sparkles,
  Moon,
  Coffee,
  Smartphone,
  Film
} from "lucide-react";
import { Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

const bgStyle = {
  minHeight: "100vh",
  width: "100%",
  background:
    "radial-gradient(circle at 85% 15%, #eef48b 0%, #c2d49f 12%, #4f7d6d 45%, #0f5a54 75%, #063d3c 100%)",
  backgroundAttachment: "fixed",
  color: "white",
  position: "relative",
  overflow: "hidden",
  fontFamily: "Arial, sans-serif",
  animation: "fadeIn 0.6s ease"
};

const pageContentStyle = {
  width: "100%"
};

const overlayLeaf = {
  position: "absolute",
  inset: 0,
  pointerEvents: "none",
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-end",
  zIndex: 0
};

const whiteLine = {
  height: 2,
  background: "rgba(255,255,255,0.7)",
  borderRadius: 999
};

const activityOptions = [
  { key: "Bekerja", icon: Briefcase },
  { key: "Belajar", icon: BookOpen },
  { key: "Perjalanan", icon: Bus },
  { key: "Olahraga", icon: Dumbbell },
  { key: "Kebersihan", icon: Sparkles },
  { key: "Tidur", icon: Moon },
  { key: "Cafee", icon: Coffee },
  { key: "Waktu layar", icon: Smartphone },
  { key: "Me Time", icon: User },
  { key: "Film", icon: Film }
];

const pieColors = [
  "#16b5ad",
  "#e76b67",
  "#f4b150",
  "#eab0b0",
  "#61749e",
  "#adb7c8",
  "#7dd3fc",
  "#f9a8d4",
  "#86efac",
  "#fca5a5"
];

function formatDateNow() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function calculateDuration(start, end) {
  if (!start || !end) return 0;

  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);

  let startMin = sh * 60 + sm;
  let endMin = eh * 60 + em;

  if (endMin < startMin) endMin += 24 * 60;

  return Number(((endMin - startMin) / 60).toFixed(2));
}

function prettyHours(value) {
  const num = Number(value);
  if (Number.isInteger(num)) return `${num} jam`;
  return `${String(num).replace(".", ",")} jam`;
}

function LogoMini({ text = "MY DAINE" }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <div
        style={{
          width: 48,
          height: 48,
          borderRadius: "50%",
          border: "1px solid rgba(255,255,255,0.55)",
          background: "rgba(255,255,255,0.12)",
          display: "grid",
          placeItems: "center"
        }}
      >
        <img
          src={logo}
          alt="logo"
          style={{ width: 28, height: 28, objectFit: "contain" }}
        />
      </div>
      <div style={{ fontWeight: 700, fontSize: 17 }}>{text}</div>
    </div>
  );
}

function GlassCard({ children, style = {} }) {
  return (
    <div
      style={{
        background: "rgba(240,240,240,0.28)",
        backdropFilter: "blur(3px)",
        border: "1px solid rgba(255,255,255,0.12)",
        ...style
      }}
    >
      {children}
    </div>
  );
}

function SplashScreen({ onStart }) {
  return (
    <div style={bgStyle}>
      <div style={overlayLeaf}>
        <img
          src={logo}
          alt="logo"
          style={{
            width: 420,
            opacity: 0.6,
            objectFit: "contain",
            animation: "float 6s ease-in-out infinite"
          }}
        />
      </div>

      <div style={{ position: "relative", zIndex: 2, padding: "34px 48px" }}>
        <LogoMini text="MY DAILY ROUTINE" />
        <div style={{ ...whiteLine, width: "56%", margin: "26px 0 0 auto" }} />

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1.1fr 0.9fr",
            alignItems: "center",
            gap: 24,
            minHeight: "78vh"
          }}
        >
          <div style={{ paddingLeft: 18 }}>
            <div style={{ fontSize: 82, fontWeight: 700, lineHeight: 1.02 }}>
              MY
              <br />
              DAINE
            </div>

            <div
              style={{
                marginTop: 28,
                fontSize: 22,
                lineHeight: 1.55,
                maxWidth: 720,
                fontWeight: 700,
                textTransform: "uppercase"
              }}
            >
              Mulai dari langkah kecil hari ini, bersama My Daine kamu bisa
              membentuk rutinitas yang lebih baik untuk masa depan yang lebih
              terarah.
            </div>

            <button
  onClick={onStart}
  {...buttonEffect}
  style={{
    marginTop: 44,
    border: "none",
    background: "#e8e4e4",
    color: "#111",
    fontWeight: 900,
    fontSize: 34,
    padding: "20px 70px",
    borderRadius: 28,
    cursor: "pointer",
    transition: "all 0.3s ease"
  }}
>
  START
</button>
          </div>

          
        </div>
      </div>
    </div>
  );
}

function AuthScreen({
  title,
  mode,
  email,
  setEmail,
  password,
  setPassword,
  confirmPassword,
  setConfirmPassword,
  onSubmit,
  onSwitch
}) {
  return (
    <div style={bgStyle}>
      <div style={overlayLeaf}>
        <img
          src={logo}
          alt="logo"
          style={{
            width: 320,
            opacity: 0.12,
            objectFit: "contain",
            animation: "float 6s ease-in-out infinite",
            filter: "blur(1px)"
          }}
        />
      </div>

      <div style={{ position: "relative", zIndex: 2, padding: "20px 48px 40px" }}>
        <div
          style={{
            textAlign: "center",
            fontSize: 64,
            fontWeight: 300,
            marginTop: 4,
            letterSpacing: 1
          }}
        >
          {title}
        </div>

        <div
          style={{
            ...whiteLine,
            width: "86%",
            margin: "14px auto 0"
          }}
        />

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            marginTop: 18
          }}
        >
          <GlassCard
            style={{
              width: 360,
              minHeight: 470,
              padding: "18px 26px 20px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center"
            }}
          >
            <div
              style={{
                marginTop: 2,
                marginBottom: 10,
                color: "#4d6b4d",
                lineHeight: 1
              }}
            >
              <User size={58} strokeWidth={2} />
            </div>

            <div
              style={{
                width: "100%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 12,
                marginTop: 2
              }}
            >
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                type="email"
                style={{
                  width: 260,
                  border: "none",
                  borderRadius: 999,
                  background: "#ece7e7",
                  padding: "14px 24px",
                  fontSize: 18,
                  color: "#111",
                  outline: "none"
                }}
              />

              {mode === "signup" && (
                <input
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm Password"
                  type="password"
                  style={{
                    width: 260,
                    border: "none",
                    borderRadius: 999,
                    background: "#ece7e7",
                    padding: "14px 24px",
                    fontSize: 18,
                    color: "#111",
                    outline: "none"
                  }}
                />
              )}

              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                type="password"
                style={{
                  width: 260,
                  border: "none",
                  borderRadius: 999,
                  background: "#ece7e7",
                  padding: "14px 24px",
                  fontSize: 18,
                  color: "#111",
                  outline: "none"
                }}
              />
            </div>

            <button
  onClick={onSubmit}
  {...buttonEffect}
  style={{
    marginTop: 14,
    width: 280,
    border: "none",
    borderRadius: 12,
    background: "linear-gradient(90deg, #0d6b67, #5fd0d0)",
    color: "white",
    fontSize: 28,
    fontWeight: 900,
    padding: "14px 20px",
    cursor: "pointer",
    transition: "all 0.3s ease"
  }}
>

              {mode === "login" ? "LOG IN" : "SIGN UP"}
            </button>

            {mode === "login" ? (
              <div
                style={{
                  marginTop: 18,
                  textAlign: "center",
                  fontSize: 16,
                  color: "white",
                  lineHeight: 1.3
                }}
              >
                Don&apos;t Have Account?{" "}
                <button
  onClick={onSwitch}
  {...buttonEffect}
  style={{
    background: "none",
    border: "none",
    color: "#ff4c4c",
    cursor: "pointer",
    fontSize: 16,
    padding: 0,
    transition: "all 0.2s ease"
  }}
>
  Register Now
</button>
              </div>
            ) : (
              <div
                style={{
                  marginTop: 18,
                  textAlign: "center",
                  fontSize: 16,
                  color: "white"
                }}
              >
                <button
  onClick={onSwitch}
  {...buttonEffect}
  style={{
    background: "none",
    border: "none",
    color: "#000000",
    cursor: "pointer",
    fontSize: 16,
    fontWeight: "bold",
    padding: 0,
    transition: "all 0.2s ease"
  }}
>
  Back to Login
</button>
              </div>
            )}
          </GlassCard>
        </div>

        <div
          style={{
            position: "absolute",
            right: 70,
            bottom: 34
          }}
        >
          <LogoMini text="MY DAINE" />
        </div>
      </div>
    </div>
  );
}

function SideMenu({ active, onNav, onAdd }) {
  const menuItemWrap = {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    cursor: "pointer",
    width: "100%"
  };

  const iconCircle = (isActive = false) => ({
    width: 88,
    height: 88,
    borderRadius: "50%",
    background: isActive ? "#dceeed" : "#e4e4e4",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0
  });

  const labelStyle = {
    fontSize: 16,
    color: "#111",
    textAlign: "center",
    lineHeight: 1.1
  };

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: 130,
        height: "100vh",
        background: "#f2f2f2",
        color: "#111",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "20px 0 24px",
        zIndex: 20
      }}
    >
      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 28
        }}
      >
        <div onClick={() => onNav("riwayat")} style={menuItemWrap}>
          <div style={iconCircle(active === "riwayat")}>
            <ClipboardList size={52} color="#111" strokeWidth={1.8} />
          </div>
          <div style={labelStyle}>Riwayat</div>
        </div>

        <div onClick={() => onNav("grafik")} style={menuItemWrap}>
          <div style={iconCircle(active === "grafik")}>
            <PieChartIcon size={52} color="#111" strokeWidth={1.8} />
          </div>
          <div style={labelStyle}>Grafik</div>
        </div>

        <div onClick={onAdd} style={menuItemWrap}>
          <div style={iconCircle(active === "tambah")}>
            <Plus size={52} color="#111" strokeWidth={1.8} />
          </div>
          <div style={labelStyle}>Tambah</div>
        </div>
      </div>

      <div style={menuItemWrap} onClick={() => onNav("saya")}>
        <div style={iconCircle(active === "saya")}>
          <User size={52} color="#111" strokeWidth={1.8} />
        </div>
        <div style={labelStyle}>Saya</div>
      </div>
    </div>
  );
}

function LayoutShell({ active, onNav, onAdd, children }) {
  return (
    <div
      style={{
        ...bgStyle,
        width: "100%",
        minHeight: "100vh",
        overflow: "hidden",
        position: "relative"
      }}
    >
      <div style={overlayLeaf}>
        <img
          src={logo}
          alt="logo"
          style={{
            width: 420,
            opacity: 0.6,
            objectFit: "contain",
            animation: "float 6s ease-in-out infinite"
          }}
        />
      </div>

      <div style={{ position: "relative", zIndex: 2 }}>
        <SideMenu active={active} onNav={onNav} onAdd={onAdd} />
      </div>

      <div
        style={{
          position: "relative",
          zIndex: 2,
          marginLeft: 130,
          height: "100vh",
          overflowY: "auto",
          overflowX: "hidden",
          padding: 0
        }}
      >
        {children}
      </div>
    </div>
  );
}

function RiwayatScreen({ groupedByDate, onNav, onAdd, onDelete, onDateClick }) {
  return (
    <LayoutShell active="riwayat" onNav={onNav} onAdd={onAdd}>
      <div style={{ padding: "22px 36px" }}>
        <div
          style={{
            fontSize: 74,
            fontWeight: 300,
            textAlign: "center",
            marginTop: 6
          }}
        >
          RIWAYAT
        </div>

        <div
          style={{
            ...whiteLine,
            width: "92%",
            margin: "10px auto 0 auto"
          }}
        />

        <div
          style={{
            marginTop: 34,
            maxWidth: 820,
            marginLeft: "auto",
            marginRight: "auto"
          }}
        >
          <h2
            style={{
              fontSize: 34,
              marginBottom: 18,
              textAlign: "center",
              color: "black"
            }}
          >
            Catatan Harian
          </h2>

          {Object.keys(groupedByDate).length === 0 ? (
            <p style={{ textAlign: "center" }}>Belum ada kegiatan</p>
          ) : (
            Object.keys(groupedByDate)
              .sort((a, b) => b.localeCompare(a))
              .map((dateStr) => (
                <div
                  key={dateStr}
                  style={{
                    background: "rgba(255,255,255,0.18)",
                    border: "1px solid rgba(255,255,255,0.25)",
                    borderRadius: 14,
                    padding: "14px 18px",
                    marginBottom: 14
                  }}
                >
                  <div
                    onClick={() => onDateClick(dateStr)}
                    style={{
                      fontSize: 24,
                      fontWeight: 700,
                      marginBottom: 10,
                      cursor: "pointer",
                      textAlign: "center"
                    }}
                  >
                    📅 {dateStr}
                  </div>

                  {groupedByDate[dateStr].map((item) => (
                    <div
                      key={item.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        background: "rgba(255,255,255,0.12)",
                        padding: "10px 12px",
                        borderRadius: 10,
                        marginBottom: 8
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "flex-start",
                          textAlign: "left"
                        }}
                      >
                        <div style={{ fontWeight: 700 }}>{item.namaKegiatan}</div>
                        <div>
                          {item.startTime} - {item.endTime} | {item.durasi}
                        </div>
                      </div>

                      <button
  onClick={() => onDelete(dateStr, item.id)}
  {...buttonEffect}
  style={{
    ...smallBtn("#ff5a5a"),
    transition: "all 0.2s ease"
  }}
>
  Hapus
</button>
                    </div>
                  ))}
                </div>
              ))
          )}
        </div>
      </div>
    </LayoutShell>
  );
}

function GrafikScreen({
  selectedDate,
  setSelectedDate,
  filteredItems,
  groupedByDate,
  onNav,
  onAdd
}) {
  const [showDateMenu, setShowDateMenu] = useState(false);

  const availableDates = useMemo(() => {
    return Object.keys(groupedByDate).sort((a, b) => b.localeCompare(a));
  }, [groupedByDate]);

  const pieData = useMemo(() => {
    if (!filteredItems.length) {
      return {
        labels: ["Belum ada data"],
        datasets: [
          {
            data: [1],
            backgroundColor: ["#cbd5e1"],
            borderWidth: 0
          }
        ]
      };
    }

    const total = filteredItems.reduce(
      (sum, item) => sum + Number(item.valueDurasi || 0),
      0
    );

    return {
      labels: filteredItems.map((item) => {
        const persen = total
          ? ((Number(item.valueDurasi || 0) / total) * 100).toFixed(1)
          : 0;
        return `${item.namaKegiatan} (${item.durasi}) - ${persen}%`;
      }),
      datasets: [
        {
          data: filteredItems.map((item) => Number(item.valueDurasi || 0)),
          backgroundColor: filteredItems.map((_, i) => pieColors[i % pieColors.length]),
          borderWidth: 0
        }
      ]
    };
  }, [filteredItems]);

  const maxBarValue = useMemo(() => {
    if (!filteredItems.length) return 10;
    const max = Math.max(...filteredItems.map((item) => Number(item.valueDurasi || 0)));
    return Math.max(max + 2, 10);
  }, [filteredItems]);

  return (
    <LayoutShell active="grafik" onNav={onNav} onAdd={onAdd}>
      <div style={{ padding: "22px 36px" }}>
        <div
          style={{
            fontSize: 74,
            fontWeight: 300,
            textAlign: "center",
            marginTop: 6
          }}
        >
          GRAFIK
        </div>

        <div
          style={{
            ...whiteLine,
            width: "92%",
            margin: "10px auto 0 auto"
          }}
        />

        <div style={{ ...pageContentStyle, marginTop: 26 }}>
          
         <div
  style={{
    width: "100%",
    display: "flex",
    justifyContent: "center",
    marginBottom: 22,
    position: "relative",
    zIndex: 5
  }}
>
  <div
    style={{
      width: "100%",
      maxWidth: 420,
      position: "relative"
    }}
  >
    <button
      onClick={() => setShowDateMenu((prev) => !prev)}
      style={{
        width: "100%",
        background: "rgba(255,255,255,0.18)",
        border: "1px solid rgba(255,255,255,0.22)",
        borderRadius: 18,
        padding: "16px 22px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        fontSize: 22,
        fontWeight: 700,
        color: "white",
        cursor: "pointer"
      }}
    >
      <span>📅 {selectedDate}</span>
      <span
  style={{
    fontSize: 28,
    transform: showDateMenu ? "rotate(180deg)" : "rotate(0deg)",
    transition: "all 0.3s ease"
  }}
>
        ⌄
      </span>
    </button>

    {showDateMenu && (
      <div
        style={{
          position: "absolute",
          top: "calc(100% + 8px)",
          left: 0,
          right: 0,
          background: "rgba(14, 74, 68, 0.95)",
          border: "1px solid rgba(255,255,255,0.18)",
          borderRadius: 16,
          padding: "8px",
          boxShadow: "0 10px 30px rgba(0,0,0,0.18)",
          maxHeight: 220,
          overflowY: "auto"
        }}
      >
        {availableDates.length ? (
          availableDates.map((date) => (
            <button
              key={date}
              onClick={() => {
                setSelectedDate(date);
                setShowDateMenu(false);
              }}
              style={{
                width: "100%",
                textAlign: "left",
                background: date === selectedDate ? "rgba(255,255,255,0.18)" : "transparent",
                border: "none",
                color: "white",
                padding: "12px 14px",
                borderRadius: 12,
                fontSize: 18,
                cursor: "pointer",
                marginBottom: 4
              }}
            >
              {date}
            </button>
          ))
        ) : (
          <div
            style={{
              color: "white",
              padding: "12px 14px",
              fontSize: 16
            }}
          >
            Belum ada riwayat tanggal
          </div>
        )}
      </div>
    )}
  </div>
</div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr",
              gap: 18
            }}
          >
            <div
              style={{
                background: "rgba(255,255,255,0.18)",
                border: "1px solid rgba(255,255,255,0.22)",
                borderRadius: 22,
                padding: "24px 20px 20px"
              }}
            >
              <h2
                style={{
                  textAlign: "center",
                  color: "black",
                  fontSize: 26,
                  fontWeight: 700,
                  marginBottom: 18
                }}
              >
                Durasi per Kegiatan (Jam)
              </h2>

              {(() => {
                const plotHeight = 220;
                const labelAreaHeight = 15;
                const minBarHeight = 18;
                const axisLeft = 34;

                return (
                  <div
                    style={{
                      height: plotHeight + labelAreaHeight + 8,
                      position: "relative",
                      marginLeft: 10,
                      marginRight: 10,
                      marginTop: 8
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        left: axisLeft,
                        right: 10,
                        top: 0,
                        height: plotHeight,
                        borderLeft: "3px solid rgba(255,255,255,0.75)",
                        borderBottom: "3px solid rgba(255,255,255,0.75)"
                      }}
                    >
                      {Array.from({ length: Math.ceil(maxBarValue / 2) + 1 }).map((_, i) => {
                        const value = i * 2;
                        const y = plotHeight - (value / maxBarValue) * plotHeight;

                        return (
                          <div
                            key={i}
                            style={{
                              position: "absolute",
                              left: 0,
                              right: 0,
                              top: y,
                              borderTop: "1px dashed rgba(255,255,255,0.25)"
                            }}
                          >
                            <span
                              style={{
                                position: "absolute",
                                left: -34,
                                top: -12,
                                color: "white",
                                fontSize: 14
                              }}
                            >
                              {value}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div
                      style={{
                        position: "absolute",
                        left: axisLeft,
                        right: 10,
                        top: 0,
                        bottom: 0,
                        display: "flex",
                        justifyContent: "space-evenly",
                        alignItems: "flex-end"
                      }}
                    >
                      {filteredItems.length ? (
                        filteredItems.map((item, idx) => {
                          const numericValue = Number(item.valueDurasi || 0);
                          const barHeight = (numericValue / maxBarValue) * plotHeight;

                          return (
                            <div
                              key={item.id}
                              style={{
                                width: 120,
                                height: plotHeight + labelAreaHeight,
                                display: "flex",
                                flexDirection: "column",
                                justifyContent: "flex-end",
                                alignItems: "center",
                                position: "relative"
                              }}
                            >
                              <div
                                style={{
                                  position: "absolute",
                                  bottom: labelAreaHeight + Math.max(barHeight, minBarHeight) + 4,
                                  fontSize: 13,
                                  color: "white",
                                  fontWeight: 700,
                                  whiteSpace: "nowrap"
                                }}
                              >
                                {numericValue} jam
                              </div>

                              <div
                                style={{
                                  width: 64,
                                  height: `${Math.max(barHeight, minBarHeight)}px`,
                                  background: idx % 2 === 0 ? "#2db7bd" : "#e66363",
                                  borderRadius: "12px 12px 0 0",
                                  marginBottom: labelAreaHeight + 8
                                }}
                              />

                              <div
                                style={{
                                  position: "absolute",
                                  bottom: 0,
                                  height: labelAreaHeight,
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  fontSize: 14,
                                  fontWeight: 700,
                                  color: "white",
                                  textAlign: "center",
                                  lineHeight: 1.1,
                                  width: "100%"
                                }}
                              >
                                {item.namaKegiatan}
                              </div>
                            </div>
                          );
                        })
                      ) : (
                        <div style={{ color: "white", marginBottom: 40 }}>Tidak ada data</div>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>

            <div
              style={{
                background: "rgba(255,255,255,0.18)",
                border: "1px solid rgba(255,255,255,0.22)",
                borderRadius: 22,
                padding: "24px 20px 20px",
                overflow: "hidden"
              }}
            >
              <h2
                style={{
                  textAlign: "center",
                  color: "black",
                  fontSize: 26,
                  fontWeight: 700,
                  marginBottom: 18
                }}
              >
                Persentase Durasi
              </h2>

              <div
                style={{
                  width: "100%",
                  maxWidth: 420,
                  margin: "0 auto"
                }}
              >
                <Pie
  data={pieData}
  options={{
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        position: "bottom",   
        labels: {
          color: "white",
          font: {
            size: 14
          },
          boxWidth: 18,
          padding: 16
        }
      }
    }
  }}
/>
              </div>
            </div>
          </div>
        </div>
      </div>
    </LayoutShell>
  );
}

function AddKegiatanScreen({
  onBack,
  selectedCategory,
  setSelectedCategory,
  startTime,
  setStartTime,
  endTime,
  setEndTime,
  onSubmit
}) {
  return (
    <div style={bgStyle}>
      <div style={overlayLeaf}>
        <img
          src={logo}
          alt="logo"
          style={{
            width: 420,
            opacity: 0.6,
            objectFit: "contain",
            animation: "float 6s ease-in-out infinite"
          
          }}
        />
      </div>

      <div style={{ position: "relative", zIndex: 2, padding: "18px 26px 34px" }}>
        <LogoMini text="MY DAINE" />

        <div style={{ textAlign: "center", fontSize: 76, fontWeight: 300, marginTop: 6 }}>
          TAMBAH KEGIATAN
        </div>

        <GlassCard style={{ marginTop: 18, padding: "34px 20px 24px" }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(5, 1fr)",
              gap: 24,
              textAlign: "center"
            }}
          >
            {activityOptions.map((item) => {
              const Icon = item.icon;
              const active = selectedCategory === item.key;

              return (
                <button
                  key={item.key}
                  onClick={() => setSelectedCategory(item.key)}
                  style={{
                    border: "none",
                    background: "transparent",
                    color: "#111",
                    cursor: "pointer"
                  }}
                >
                  <div
                    style={{
                      width: 100,
                      height: 100,
                      borderRadius: "50%",
                      background: active ? "#bfe8e7" : "#e7e4e4",
                      display: "grid",
                      placeItems: "center",
                      margin: "0 auto 10px"
                    }}
                  >
                    <Icon size={52} color="#111" />
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 500 }}>{item.key}</div>
                </button>
              );
            })}
          </div>

          <div
  style={{
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 20,
    marginTop: 34,
    marginLeft: 90,
    flexWrap: "wrap"
  }}
>
  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: 18,
      flexWrap: "wrap",
      flex: 1,
      minWidth: 0
    }}
  >
    <div
      style={{
        fontSize: 42,
        fontWeight: 700,
        lineHeight: 1
      }}
    >
      DURASI :
    </div>

    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        fontSize: 24
      }}
    >
      <span>Mulai :</span>
      <input
        type="time"
        value={startTime}
        onChange={(e) => setStartTime(e.target.value)}
        style={timeInputStyle}
      />
    </div>

    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        fontSize: 24
      }}
    >
      <span>Selesai :</span>
      <input
        type="time"
        value={endTime}
        onChange={(e) => setEndTime(e.target.value)}
        style={timeInputStyle}
      />
    </div>
  </div>

  <button
  onClick={onSubmit}
  style={addButtonStyle}
  onMouseEnter={(e) => {
    e.currentTarget.style.transform = "scale(1.05)";
  }}
  onMouseLeave={(e) => {
    e.currentTarget.style.transform = "scale(1)";
  }}
  onMouseDown={(e) => {
    e.currentTarget.style.transform = "scale(0.95)";
  }}
  onMouseUp={(e) => {
    e.currentTarget.style.transform = "scale(1)";
  }}
>
  TAMBAHKAN
</button>
</div>

        </GlassCard>

        <button onClick={onBack} style={backCircleStyle}>
          <ArrowLeft size={40} color="white" />
        </button>
      </div>
    </div>
  );
}

const timeInputStyle = {
  marginLeft: 0,
  padding: "8px 10px",
  borderRadius: 8,
  border: "1px solid #ddd",
  fontSize: 18,
  width: 160
};

const addButtonStyle = {
  border: "none",
  borderRadius: 14,
  background: "linear-gradient(90deg, #0c6c66, #59d0d0)",
  color: "black",
  fontWeight: 900,
  fontSize: 22,
  padding: "16px 22px",
  minWidth: 220,
  transition: "all 0.3s ease",
  cursor: "pointer"
};

const buttonEffect = {
  onMouseEnter: (e) => (e.currentTarget.style.transform = "scale(1.05)"),
  onMouseLeave: (e) => (e.currentTarget.style.transform = "scale(1)"),
  onMouseDown: (e) => (e.currentTarget.style.transform = "scale(0.95)"),
  onMouseUp: (e) => (e.currentTarget.style.transform = "scale(1)")
};

const backCircleStyle = {
  position: "fixed",
  left: 20,
  bottom: 28,
  width: 78,
  height: 78,
  borderRadius: "50%",
  background: "#d7d7d7",
  border: "none",
  cursor: "pointer",
  display: "grid",
  placeItems: "center",
  zIndex: 5
};

const smallBtn = (bg) => ({
  border: "none",
  borderRadius: 8,
  background: bg,
  color: "white",
  padding: "8px 14px",
  cursor: "pointer",
  fontWeight: 700
});

function SayaScreen({ user, onNav, onAdd, onLogout }) {
  return (
    <LayoutShell active="saya" onNav={onNav} onAdd={onAdd}>
      <div
        style={{
          position: "relative",
          minHeight: "100vh",
          padding: "26px 34px",
          overflow: "hidden"
        }}
      >
        {/* CONTENT UTAMA */}
        <div style={{ position: "relative", zIndex: 2 }}>
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: 34,
              marginTop: 20,
              marginLeft: 10
            }}
          >
            {/* FOTO */}
            <div
              style={{
                width: 170,
                display: "flex",
                flexDirection: "column",
                alignItems: "center"
              }}
            >
              <div
                style={{
                  width: 92,
                  height: 92,
                  borderRadius: "50%",
                  border: "4px solid rgba(0,0,0,0.7)",
                  background: "#f5f5f5",
                  marginBottom: 12
                }}
              />

              <div
                style={{
                  width: 140,
                  height: 78,
                  border: "4px solid rgba(0,0,0,0.7)",
                  borderTopLeftRadius: 80,
                  borderTopRightRadius: 80,
                  borderBottom: "none",
                  background: "#f5f5f5"
                }}
              />
            </div>

            {/* INFO USER */}
            <div
              style={{
                paddingTop: 8,
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                textAlign: "left"
              }}
            >
              <div
                style={{
                  fontSize: 25,
                  fontWeight: "bold",
                  color: "#111",
                  marginBottom: 6
                }}
              >
                Saya
              </div>

              <div
                style={{
                  fontSize: 30,
                  fontWeight: 700,
                  color: "white",
                  lineHeight: 1.2,
                  marginBottom: 18,
                  wordBreak: "break-word",
                  maxWidth: 420
                }}
              >
                {user?.email || "EMAIL"}
              </div>

              <button
  onClick={onLogout}
  {...buttonEffect}
  style={{
    border: "none",
    borderRadius: 14,
    background: "linear-gradient(90deg, #0b6b67, #55cfd0)",
    color: "black",
    padding: "14px 34px",
    fontSize: 15,
    fontWeight: 800,
    cursor: "pointer",
    boxShadow: "0 6px 18px rgba(0,0,0,0.12)",
    transition: "all 0.3s ease"
  }}
>
  LOG OUT
</button>
            </div>
          </div>
        </div>

        {/* 🔥 TEKS BAWAH */}
        <div
          style={{
            position: "absolute",
            bottom: 65,
            left: 0,
            width: "100%",
            textAlign: "center",
            fontSize: 22,
            fontWeight: 500,
            color: "rgba(255,255,255,0.85)",
            letterSpacing: 0.5
          }}
        >
          "Kualitas hidupmu adalah resonansi dari rutinitasmu."
        </div>
      </div>
    </LayoutShell>
  );
}

export default function App() {
  const [screen, setScreen] = useState("splash");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [user, setUser] = useState(null);
  const [kegiatanFlat, setKegiatanFlat] = useState([]);

  const [selectedCategory, setSelectedCategory] = useState("Belajar");
  const [startTime, setStartTime] = useState("08:00");
  const [endTime, setEndTime] = useState("10:00");
  const [selectedDate, setSelectedDate] = useState(formatDateNow());

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      setKegiatanFlat([]);
      return;
    }

    const kegiatanRef = ref(db, "kegiatan/" + user.uid);
    const unsubscribe = onValue(kegiatanRef, (snapshot) => {
      const data = snapshot.val() || {};
      const result = [];

      Object.keys(data).forEach((dateKey) => {
        const dayItems = data[dateKey] || {};
        Object.keys(dayItems).forEach((id) => {
          result.push({
            id,
            date: dateKey,
            ...dayItems[id]
          });
        });
      });

      result.sort((a, b) => {
        if (a.date === b.date) return a.startTime.localeCompare(b.startTime);
        return b.date.localeCompare(a.date);
      });

      setKegiatanFlat(result);
    });

    return () => unsubscribe();
  }, [user]);

  const groupedByDate = useMemo(() => {
    const grouped = {};
    kegiatanFlat.forEach((item) => {
      if (!grouped[item.date]) grouped[item.date] = [];
      grouped[item.date].push(item);
    });
    return grouped;
  }, [kegiatanFlat]);

  const filteredItems = useMemo(() => {
    return kegiatanFlat.filter((item) => item.date === selectedDate);
  }, [kegiatanFlat, selectedDate]);

  const register = () => {
    if (password !== confirmPassword) {
      alert("Confirm password tidak sama");
      return;
    }

    createUserWithEmailAndPassword(auth, email, password)
      .then(() => {
        alert("Sign up berhasil!");
        setScreen("riwayat");
      })
      .catch((error) => alert(error.message));
  };

  const login = () => {
    signInWithEmailAndPassword(auth, email, password)
      .then(() => {
        alert("Login berhasil!");
        setScreen("riwayat");
      })
      .catch((error) => alert(error.message));
  };

  const logout = () => {
    signOut(auth)
      .then(() => {
        setScreen("splash");
        setEmail("");
        setPassword("");
        setConfirmPassword("");
      })
      .catch((error) => alert(error.message));
  };

  const tambahKegiatan = () => {
    if (!selectedCategory || !startTime || !endTime) {
      alert("Lengkapi kegiatan");
      return;
    }

    if (!user) {
      alert("User belum login");
      return;
    }

    const today = formatDateNow();
    const durasiNum = calculateDuration(startTime, endTime);

    push(ref(db, `kegiatan/${user.uid}/${today}`), {
      namaKegiatan: selectedCategory,
      startTime,
      endTime,
      valueDurasi: durasiNum,
      durasi: prettyHours(durasiNum),
      createdAt: new Date().toISOString()
    })
      .then(() => {
        setSelectedDate(today);
        setScreen("grafik");
      })
      .catch((error) => alert(error.message));
  };

  const hapusKegiatan = (dateStr, id) => {
    if (!user) return;
    remove(ref(db, `kegiatan/${user.uid}/${dateStr}/${id}`)).catch((error) =>
      alert(error.message)
    );
  };

  if (screen === "splash") {
    return <SplashScreen onStart={() => setScreen("login")} />;
  }

  if (screen === "login") {
    return (
      <AuthScreen
        title="LOGIN MEMBER"
        mode="login"
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        confirmPassword={confirmPassword}
        setConfirmPassword={setConfirmPassword}
        onSubmit={login}
        onSwitch={() => setScreen("signup")}
      />
    );
  }

  if (screen === "signup") {
    return (
      <AuthScreen
        title="SIGN UP"
        mode="signup"
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        confirmPassword={confirmPassword}
        setConfirmPassword={setConfirmPassword}
        onSubmit={register}
        onSwitch={() => setScreen("login")}
      />
    );
  }

  if (!user) {
    return <SplashScreen onStart={() => setScreen("login")} />;
  }

  if (screen === "tambah") {
    return (
      <AddKegiatanScreen
        onBack={() => setScreen("riwayat")}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        startTime={startTime}
        setStartTime={setStartTime}
        endTime={endTime}
        setEndTime={setEndTime}
        onSubmit={tambahKegiatan}
      />
    );
  }

  if (screen === "grafik") {
  return (
    <GrafikScreen
      selectedDate={selectedDate}
      setSelectedDate={setSelectedDate}
      filteredItems={filteredItems}
      groupedByDate={groupedByDate}
      onNav={setScreen}
      onAdd={() => setScreen("tambah")}
    />
  );
}

  if (screen === "saya") {
    return (
      <SayaScreen
        user={user}
        onNav={setScreen}
        onAdd={() => setScreen("tambah")}
        onLogout={logout}
      />
    );
  }

  return (
    <RiwayatScreen
      groupedByDate={groupedByDate}
      onNav={setScreen}
      onAdd={() => setScreen("tambah")}
      onDelete={hapusKegiatan}
      onDateClick={(dateStr) => {
        setSelectedDate(dateStr);
        setScreen("grafik");
      }}
    />
  );
}