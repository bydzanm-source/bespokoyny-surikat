import { renderMarkup } from "../../shared/ui/markup";
export interface StoredNote {
  text: string;
  blob?: Blob | null;
  type?: string;
  data?: ArrayBuffer;
  updated?: number;
}
function storeNote(): Promise<IDBValidKey[]>;
function storeNote(
  key: string,
  value?: StoredNote | null,
): Promise<StoredNote | undefined>;
// Commit the note and its attachment together before granting the exercise reward.
function storeNote(
  key?: string,
  value?: StoredNote | null,
): Promise<StoredNote | IDBValidKey[] | undefined> {
  return new Promise<StoredNote | IDBValidKey[] | undefined>(
    (resolve, reject) => {
      const open = indexedDB.open("meerkat-day-notes", 1);
      open.onupgradeneeded = () => open.result.createObjectStore("notes");
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const db = open.result;
        try {
          const tx = db.transaction(
            "notes",
            value === undefined ? "readonly" : "readwrite",
          );
          const notes = tx.objectStore("notes");
          const request =
            key === undefined
              ? notes.getAllKeys()
              : value === undefined
                ? notes.get(key)
                : value
                  ? notes.put(value, key)
                  : notes.delete(key);
          tx.oncomplete = () => resolve(request.result);
          tx.onabort = () => reject(tx.error);
        } catch (error) {
          reject(error);
        } finally {
          db.close();
        }
      };
    },
  );
}
export const noteKeys = () => storeNote();
export function mountNote(
  host: HTMLElement,
  key: string,
  onSaved: (note: StoredNote, key: string) => void,
  onLoaded?: (note: StoredNote) => void,
) {
  renderMarkup(
    host,
    `<fieldset class="trainer-note" disabled>
    <legend>Мой момент</legend>
    <textarea rows="3" placeholder="Можно в двух словах…" aria-label="Ответ сурикату"></textarea>
    <div class="tn-tools">
      <input type="file" accept="image/*" hidden>
      <button type="button" data-photo>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h4l2-3h6l2 3h4q1 0 1 2v11q0 1-2 1H4q-2 0-2-2V8q0-2 1-2Z"/><circle cx="12" cy="13" r="4"/></svg>Фото
      </button>
      <button type="button" data-voice aria-pressed="false">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0m-7 7v5m-4 0h8"/></svg>
        <span>Голос</span>
      </button>
    </div>
    <div class="tn-media" hidden><button type="button" data-detach>Убрать вложение</button></div>
    <small role="status"></small>
    <button type="button" class="primary wide" data-note-save disabled>Сохранить ответ</button>
    <button type="button" data-note-delete hidden>Удалить ответ</button>
    <small>Ответ хранится только в этом браузере. Очистка данных сайта удалит его.</small>
  </fieldset>`,
  );
  const find = <T extends HTMLElement>(selector: string) =>
    host.querySelector<T>(selector)!;
  const fields = find<HTMLFieldSetElement>("fieldset"),
    text = find<HTMLTextAreaElement>("textarea"),
    status = find<HTMLElement>("[role=status]");
  const photo = find<HTMLButtonElement>("[data-photo]"),
    file = find<HTMLInputElement>("input"),
    voice = find<HTMLButtonElement>("[data-voice]");
  const media = find<HTMLElement>(".tn-media"),
    detach = find<HTMLButtonElement>("[data-detach]");
  const save = find<HTMLButtonElement>("[data-note-save]"),
    remove = find<HTMLButtonElement>("[data-note-delete]");
  let disposed = false,
    asking = false;
  let saved: StoredNote | null | undefined;
  let blob: Blob | null | undefined;
  let preview: HTMLImageElement | HTMLAudioElement | null = null;
  let recorder: MediaRecorder | null = null;
  let timer: ReturnType<typeof setInterval> | undefined;
  function refresh(message = "") {
    status.textContent = message;
    asking = false;
    remove.textContent = "Удалить ответ";
    remove.hidden = !saved;
    photo.disabled = detach.disabled = remove.disabled = !!recorder;
    const unchanged =
      (saved?.text || "") === text.value.trim() && saved?.blob === blob;
    save.disabled = !!recorder || unchanged || (!text.value.trim() && !blob);
    save.textContent = saved ? "Сохранить изменения" : "Сохранить ответ";
  }
  function clearPreview() {
    if (!preview) return;
    if (preview instanceof HTMLAudioElement) preview.pause();
    URL.revokeObjectURL(preview.src);
    preview.remove();
    preview = null;
  }
  function attach(value: Blob | null | undefined) {
    clearPreview();
    blob = value;
    media.hidden = !blob;
    if (blob) {
      preview = document.createElement(
        blob.type.startsWith("image/") ? "img" : "audio",
      );
      if (preview instanceof HTMLImageElement) preview.alt = "Фото момента";
      else preview.controls = true;
      preview.src = URL.createObjectURL(blob);
      media.prepend(preview);
    }
    refresh();
  }
  text.oninput = () => refresh();
  photo.onclick = () => file.click();
  file.onchange = () => {
    const selected = file.files?.[0];
    file.value = "";
    if (!selected) return;
    if (!selected.type.startsWith("image/"))
      return refresh("Выбери файл изображения.");
    attach(selected);
  };
  detach.onclick = () => attach(null);
  function stopRecording() {
    clearInterval(timer);
    if (!recorder) return;
    if (recorder.state === "recording") recorder.stop();
    recorder.stream.getTracks().forEach((track) => track.stop());
  }
  voice.disabled =
    !window.MediaRecorder || !navigator.mediaDevices?.getUserMedia;
  if (voice.disabled)
    voice.querySelector("span")!.textContent = "Без микрофона";
  voice.onclick = async () => {
    if (recorder) return stopRecording();
    fields.disabled = true;
    refresh("Разреши доступ к микрофону для записи.");
    let stream: MediaStream | undefined;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (disposed || document.hidden) {
        stream.getTracks().forEach((track) => track.stop());
        refresh();
        return;
      }
      const chunks: Blob[] = [];
      recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (event) => {
        if (event.data.size) chunks.push(event.data);
      };
      recorder.onerror = () => {
        chunks.length = 0;
        stopRecording();
      };
      recorder.onstop = () => {
        stopRecording();
        recorder = null;
        if (disposed) return;
        voice.setAttribute("aria-pressed", "false");
        voice.querySelector("span")!.textContent = "Голос";
        if (chunks.length) attach(new Blob(chunks, { type: chunks[0].type }));
        else
          refresh("Запись не получилась. Попробуй ещё раз или напиши ответ.");
      };
      recorder.start();
      voice.setAttribute("aria-pressed", "true");
      let left = 60;
      voice.querySelector("span")!.textContent = "Стоп · 60";
      timer = setInterval(() => {
        voice.querySelector("span")!.textContent = "Стоп · " + --left;
        if (!left) stopRecording();
      }, 1000);
      refresh("Идёт запись голоса, до одной минуты.");
    } catch {
      stream?.getTracks().forEach((track) => track.stop());
      recorder = null;
      refresh("Микрофон недоступен. Можно написать ответ или добавить фото.");
    } finally {
      fields.disabled = false;
    }
  };
  async function commit(value: StoredNote | null) {
    fields.disabled = true;
    try {
      // WebKit can reject File and Blob objects in private IndexedDB transactions.
      const attachment = value?.blob;
      await storeNote(
        key,
        attachment
          ? {
              updated: Date.now(),
              text: value.text,
              type: attachment.type,
              data: await attachment.arrayBuffer(),
            }
          : value
            ? { ...value, updated: Date.now() }
            : null,
      );
    } catch {
      if (!disposed)
        refresh(
          "Не удалось сохранить изменения. Проверь свободное место и доступ к данным сайта.",
        );
      return;
    } finally {
      fields.disabled = false;
    }
    if (disposed) return;
    saved = value;
    if (!saved) {
      text.value = "";
      attach(null);
    }
    refresh(saved ? "Ответ сохранён" : "Ответ удалён");
    if (saved) onSaved(saved, key);
    else host.dispatchEvent(new CustomEvent("note-removed", { bubbles: true }));
  }
  save.onclick = () => commit({ text: text.value.trim(), blob });
  remove.onclick = () => {
    if (asking) return commit(null);
    asking = true;
    remove.textContent = "Подтвердить удаление";
    status.textContent =
      "Удалить этот ответ вместе с вложением? Нажми ещё раз.";
  };
  storeNote(key)
    .then((note) => {
      if (disposed) return;
      saved = note?.data
        ? { text: note.text, blob: new Blob([note.data], { type: note.type }) }
        : note;
      text.value = note?.text || "";
      attach(saved?.blob);
      if (saved) onLoaded?.(saved);
      fields.disabled = false;
    })
    .catch(() => {
      if (!disposed)
        status.textContent =
          "Не удалось открыть записи. Разреши хранение данных сайта в браузере.";
    });
  const visibility = () => {
    if (document.hidden) stopRecording();
  };
  document.addEventListener("visibilitychange", visibility);
  window.addEventListener("pagehide", stopRecording);
  return () => {
    disposed = true;
    stopRecording();
    clearPreview();
    document.removeEventListener("visibilitychange", visibility);
    window.removeEventListener("pagehide", stopRecording);
  };
}
