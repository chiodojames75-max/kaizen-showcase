//
//  KZModel.swift
//  KaizenWidget
//
//  Dec 14 b · the founder ("you can check them off in the widgets"): what the widgets show, and the buttons on them.
//  Today saves everything it shows into the shared app group. A check-off on a widget changes the saved copy at once
//  (so the widget updates right away) and leaves a note for the app, which does the same check-off on Today the next
//  time it opens. Nothing goes online.
//

import WidgetKit
import SwiftUI
import AppIntents

let kzGroup = "group.co.kaizencode.kaizen"

struct KZItem: Codable, Hashable {
    var k: String
    var sec: String
    var id: String
    var t: String
    var sub: String?
    var time: String?
    var on: Bool
    var col: String?
    var fl: Int?
}

struct KZQuit: Codable, Hashable {
    var id: String
    var t: String
    var days: Int
    var ans: String?
}

/// Dec 22 · the founder: the quote of the day, one for each of the next 30 days.
struct KZQuote: Codable, Hashable {
    var d: String
    var q: String
    var a: String?
}

struct KZToday: Codable {
    var day: String = ""
    var done: Int = 0
    var total: Int = 0
    var k66: Int = 0
    var k66Live: Bool = false
    var k66Today: Bool = false
    var k66Name: String = ""
    var k66Note: String? = nil
    var streak: Int = 0
    var next: String = ""
    var nextWhen: String = ""
    var items: [KZItem]? = nil
    var quits: [KZQuit]? = nil
    var prompt: String? = nil
    var bio: String? = nil
    var nextMedal: Int? = nil
    var cps: [Int]? = nil
    var tree: String? = nil   // Dec 21: which of the 15 trees is growing (its art folder name)
    var quotes: [KZQuote]? = nil

    static func load() -> KZToday? {
        guard let s = UserDefaults(suiteName: kzGroup)?.string(forKey: "today"), let d = s.data(using: .utf8) else { return nil }
        return try? JSONDecoder().decode(KZToday.self, from: d)
    }
    func save() {
        guard let d = try? JSONEncoder().encode(self), let s = String(data: d, encoding: .utf8) else { return }
        UserDefaults(suiteName: kzGroup)?.set(s, forKey: "today")
    }

    /// Today's key, the same way the app writes it (yyyy-MM-dd, local time).
    static func todayKey(_ date: Date = Date()) -> String {
        let f = DateFormatter(); f.calendar = Calendar(identifier: .gregorian); f.locale = Locale(identifier: "en_US_POSIX"); f.dateFormat = "yyyy-MM-dd"
        return f.string(from: date)
    }

    /// Saved from an earlier day: the 66 count and streak carry over, today's check-offs start empty.
    func forDay(_ key: String) -> KZToday {
        if day == key { return self }
        var t = self
        t.done = 0; t.k66Today = false; t.day = key
        t.items = items?.map { var i = $0; i.on = false; return i }
        t.quits = quits?.map { var q = $0; q.ans = nil; return q }
        if let first = t.items?.first(where: { $0.sec == "todo" }) { t.next = first.t; t.nextWhen = first.time ?? "" }
        return t
    }

    /// This day's quote. Kaizen closed for over a month: start the list again, a new one each day.
    var quote: KZQuote? {
        guard let l = quotes, !l.isEmpty else { return nil }
        if let q = l.first(where: { $0.d == day }) { return q }
        let f = DateFormatter(); f.calendar = Calendar(identifier: .gregorian); f.locale = Locale(identifier: "en_US_POSIX"); f.dateFormat = "yyyy-MM-dd"; f.timeZone = TimeZone(identifier: "UTC")
        let n = Int((f.date(from: day) ?? Date()).timeIntervalSince1970 / 86400)
        return l[abs(n) % l.count]
    }

    var allItems: [KZItem] { items ?? [] }
    var openItems: [KZItem] { allItems.filter { !$0.on } }
    var doneItems: [KZItem] { allItems.filter { $0.on } }
    var todos: [KZItem] { allItems.filter { $0.sec == "todo" } }
    var goals: [KZItem] { allItems.filter { $0.sec == "goal" } }
    /// The focus habit is a habit too, and comes first.
    var habits: [KZItem] { allItems.filter { $0.sec == "k66" } + allItems.filter { $0.sec == "hab" } }
    var k66Item: KZItem? { allItems.first { $0.sec == "k66" } }
    var checkpoints: [Int] { cps ?? [7, 11, 22, 33, 44, 55] }
    var nextCheckpoint: Int { checkpoints.first { $0 > k66 } ?? 66 }
}

/// The notes the widgets leave for the app (done on Today the next time Kaizen opens).
enum KZStore {
    static let opsKey = "widgetOps"
    static func addOp(_ op: [String: Any]) {
        let d = UserDefaults(suiteName: kzGroup)
        var list: [[String: Any]] = []
        if let s = d?.string(forKey: opsKey), let data = s.data(using: .utf8),
           let a = try? JSONSerialization.jsonObject(with: data) as? [[String: Any]] { list = a }
        list.append(op)
        if let data = try? JSONSerialization.data(withJSONObject: Array(list.suffix(60))), let s = String(data: data, encoding: .utf8) {
            d?.set(s, forKey: opsKey)
        }
    }
    static func toggle(key: String, on: Bool) {
        guard var t = KZToday.load()?.forDay(KZToday.todayKey()) else { return }
        guard var items = t.items, let i = items.firstIndex(where: { $0.k == key }) else { return }
        if items[i].on != on {
            items[i].on = on
            t.done = max(0, t.done + (on ? 1 : -1))
            if items[i].sec == "k66" { t.k66Today = on; t.k66 = max(0, t.k66 + (on ? 1 : -1)) }
            t.items = items
            if let n = items.first(where: { !$0.on && $0.sec == "todo" }) ?? items.first(where: { !$0.on }) { t.next = n.t; t.nextWhen = n.time ?? n.sub ?? "" } else { t.next = ""; t.nextWhen = "" }
            t.save()
            addOp(["k": key, "on": on])
        }
    }
    static func quit(id: String, answer: String) {
        guard var t = KZToday.load()?.forDay(KZToday.todayKey()) else { return }
        guard var qs = t.quits, let i = qs.firstIndex(where: { $0.id == id }) else { return }
        let was = qs[i].ans ?? ""
        let now = answer == "undo" ? "" : answer
        if was == now { return }
        if was == "clean" { t.done = max(0, t.done - 1); qs[i].days = max(0, qs[i].days - 1) }
        if now == "clean" { t.done += 1; qs[i].days += 1 }
        qs[i].ans = now.isEmpty ? nil : now
        t.quits = qs
        t.save()
        if !now.isEmpty { addOp(["q": id, "a": now]) }
    }
}

struct KZToggleIntent: AppIntent {
    static var title: LocalizedStringResource = "Check off"
    static var isDiscoverable: Bool = false
    @Parameter(title: "Item") var key: String
    @Parameter(title: "Done") var on: Bool
    init() {}
    init(key: String, on: Bool) { self.key = key; self.on = on }
    func perform() async throws -> some IntentResult {
        KZStore.toggle(key: key, on: on)
        return .result()
    }
}

struct KZQuitIntent: AppIntent {
    static var title: LocalizedStringResource = "Quit check-in"
    static var isDiscoverable: Bool = false
    @Parameter(title: "Quit") var id: String
    @Parameter(title: "Answer") var answer: String
    init() {}
    init(id: String, answer: String) { self.id = id; self.answer = answer }
    func perform() async throws -> some IntentResult {
        KZStore.quit(id: id, answer: answer)
        return .result()
    }
}

struct KZEntry: TimelineEntry {
    let date: Date
    let today: KZToday?
    /// the quit check-in opens at 9 PM, like the app
    var evening: Bool { Calendar.current.component(.hour, from: date) >= 21 }
}

struct Provider: TimelineProvider {
    static let sample: KZToday = {
        var t = KZToday(day: KZToday.todayKey(), done: 2, total: 8, k66: 21, k66Live: true, k66Today: false, k66Name: "Read 1 chapter",
                        k66Note: "Then write a journal entry about it", streak: 21, next: "Email professor", nextWhen: "2 PM")
        t.items = [
            KZItem(k: "k66:s", sec: "k66", id: "s", t: "Read 1 chapter", sub: "Focus Habit", time: nil, on: false, col: "#F2C14E", fl: nil),
            KZItem(k: "hab:g", sec: "hab", id: "g", t: "Gym", sub: nil, time: nil, on: true, col: "#5FC28C", fl: 3),
            KZItem(k: "hab:p", sec: "hab", id: "p", t: "No phone first hour", sub: nil, time: nil, on: false, col: "#6E98D6", fl: nil),
            KZItem(k: "goal:r", sec: "goal", id: "r", t: "Run 3 miles", sub: "Half marathon", time: nil, on: false, col: "#5FC28C", fl: nil),
            KZItem(k: "todo:t:1", sec: "todo", id: "1", t: "Email professor", sub: nil, time: "2 PM", on: false, col: nil, fl: nil),
            KZItem(k: "todo:t:2", sec: "todo", id: "2", t: "Finish problem set", sub: nil, time: "Afternoon", on: false, col: nil, fl: nil),
            KZItem(k: "todo:t:3", sec: "todo", id: "3", t: "Laundry", sub: nil, time: "Evening", on: true, col: nil, fl: nil)]
        t.quits = [KZQuit(id: "q", t: "No vaping", days: 41, ans: nil)]
        t.prompt = "What's the thought you keep having lately?"
        t.bio = "Someone who shows up, even on the boring days."
        t.nextMedal = 25
        t.quotes = [KZQuote(d: t.day, q: "Do what you can, with what you have, where you are.", a: "Theodore Roosevelt")]
        return t
    }()

    func placeholder(in context: Context) -> KZEntry { KZEntry(date: Date(), today: Self.sample) }

    func getSnapshot(in context: Context, completion: @escaping (KZEntry) -> Void) {
        let t = KZToday.load()?.forDay(KZToday.todayKey())
        completion(t == nil && context.isPreview ? placeholder(in: context) : KZEntry(date: Date(), today: t))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<KZEntry>) -> Void) {
        let now = Date(), cal = Calendar.current
        let midnight = cal.startOfDay(for: cal.date(byAdding: .day, value: 1, to: now) ?? now.addingTimeInterval(86400))
        let ninePM = cal.date(bySettingHour: 21, minute: 0, second: 5, of: now) ?? now
        let saved = KZToday.load()
        var dates = [now]
        if ninePM > now { dates.append(ninePM) }
        dates.append(midnight.addingTimeInterval(5))
        let entries = dates.map { KZEntry(date: $0, today: saved?.forDay(KZToday.todayKey($0))) }
        completion(Timeline(entries: entries, policy: .after(midnight.addingTimeInterval(60))))
    }
}

/// Dec 21 · the founder: the focus habit's oak. The same stages as KZOAK in the app's web code (kzoak-1221); change both together.
/// It only looks at finished check-offs, so a missed day pauses the tree and never shrinks it.
enum KZOak {
    static let at = [0, 3, 7, 14, 30, 45, 66]
    static let names = ["Seed", "Sprout", "Seedling", "Sapling", "Young tree", "Tall tree", "Full tree"]
    static func day(_ n: Int) -> Int { max(0, min(66, n)) }
    static func stage(_ n: Int) -> Int { at.lastIndex { $0 <= day(n) } ?? 0 }
    static func scale(_ n: Int) -> Double {
        let d = day(n), i = stage(d); if i == 6 { return 1 }
        let a = d >= 55 ? 55 : at[i], len = (d >= 45 && d < 55 ? 55 : at[i + 1]) - a - 1
        return 0.9 + 0.1 * (len > 0 ? Double(d - a) / Double(len) : 1)
    }
    /// The picture for a day of any tree. Day 55 has its own (fuller, not full yet).
    static func file(_ n: Int, _ tree: String?) -> String {
        let d = day(n), i = d >= 55 && d < 66 ? "5b" : "\(stage(d))"
        let t = (tree ?? "oak").allSatisfy { $0.isLetter } ? (tree ?? "oak") : "oak"
        return "\(t)\(i)"
    }
    static func say(_ n: Int) -> String { "\(names[stage(n)]), day \(day(n)) of 66." }
}
