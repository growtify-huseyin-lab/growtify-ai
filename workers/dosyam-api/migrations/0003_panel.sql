-- Kişisel panel (CEO 2026-12-05): haftalık kazanım + yönetici ekranı mentor notları.
-- Yönetici erişimleri mevcut audit_log tablosuna yazılır (actor = yöneticinin öğrenci kimliği).

-- "Bu hafta ne kazandım?": haftada bir kayıt (pazartesi), kısa metin + kazanılan dakika.
-- Yazılabilir: aktif mod + Temel ölçüm penceresi (28–58. gün) + Free ilk 30 gün (CEO 2026-12-05).
CREATE TABLE kazanim_weeks (
  id          TEXT PRIMARY KEY,
  student_id  TEXT NOT NULL REFERENCES students(id),
  week_start  TEXT NOT NULL,            -- ISO tarih (pazartesi)
  metin       TEXT NOT NULL,
  dakika      INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL,
  UNIQUE (student_id, week_start)
);
CREATE INDEX kazanim_weeks_week ON kazanim_weeks (week_start);

-- Mentor notu: yalnız yönetici ekranında görünür, öğrenci görmez (CEO 2026-12-05).
CREATE TABLE mentor_notes (
  id          TEXT PRIMARY KEY,
  student_id  TEXT NOT NULL REFERENCES students(id),
  author_id   TEXT NOT NULL,            -- yazan yöneticinin öğrenci kimliği
  body        TEXT NOT NULL,
  created_at  TEXT NOT NULL
);
CREATE INDEX mentor_notes_student ON mentor_notes (student_id, created_at);
CREATE INDEX audit_log_created ON audit_log (created_at);
