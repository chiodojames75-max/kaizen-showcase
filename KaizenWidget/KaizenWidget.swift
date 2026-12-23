//
//  KaizenWidget.swift
//  KaizenWidget
//
//  Dec 14 b · the founder approved the sketches: 66 Day (small, medium, Lock Screen), Today with check-offs and the quit lock,
//  To-dos, Quick note (Home Screen and Lock Screen), Journal, Streak, Who you're becoming and Next up (Lock Screen).
//  Everything they show comes from Today (KZModel.swift). Taps open the right screen in Kaizen (kaizengrow://w/...).
//

import WidgetKit
import SwiftUI
import AppIntents

let kzGold = Color(red: 242 / 255, green: 193 / 255, blue: 78 / 255)
let kzDim = Color(red: 150 / 255, green: 146 / 255, blue: 140 / 255)
let kzInk = Color(red: 245 / 255, green: 243 / 255, blue: 238 / 255)
let kzGreen = Color(red: 60 / 255, green: 207 / 255, blue: 122 / 255)

func kzURL(_ p: String) -> URL { URL(string: "kaizengrow://w/" + p)! }

extension Color {
    init(hex: String?) {
        var h = (hex ?? "").trimmingCharacters(in: CharacterSet(charactersIn: "# "))
        if h.count == 3 { h = h.map { "\($0)\($0)" }.joined() }
        var v: UInt64 = 0
        guard h.count == 6, Scanner(string: h).scanHexInt64(&v) else { self = Color(white: 0.56); return }
        self = Color(red: Double((v >> 16) & 255) / 255, green: Double((v >> 8) & 255) / 255, blue: Double(v & 255) / 255)
    }
}

/// Day 1 neon yellow, warming through orange to a red sunset by day 66 (same as the app's ring).
func kzSun(_ day: Int) -> Color {
    let t = Double(max(1, min(66, day)) - 1) / 65
    let a = (0.94, 1.0, 0.31), b = (1.0, 0.65, 0.16), c = (1.0, 0.28, 0.25)
    func mix(_ x: (Double, Double, Double), _ y: (Double, Double, Double), _ u: Double) -> Color {
        Color(red: x.0 + (y.0 - x.0) * u, green: x.1 + (y.1 - x.1) * u, blue: x.2 + (y.2 - x.2) * u)
    }
    return t < 0.6 ? mix(a, b, t / 0.6) : mix(b, c, (t - 0.6) / 0.4)
}

// MARK: - Background

/// Dec 15 · the founder: every widget is black glass. Near black, a soft light across the top like a glass edge catching light,
/// and a thin bright rim around the shape.
struct KZBackground: View {
    var glow: Bool = false
    var body: some View {
        ZStack {
            LinearGradient(colors: [Color(red: 0.085, green: 0.085, blue: 0.095), Color(red: 0.03, green: 0.03, blue: 0.035)], startPoint: .top, endPoint: .bottom)
            LinearGradient(stops: [.init(color: .white.opacity(0.11), location: 0), .init(color: .white.opacity(0.03), location: 0.38), .init(color: .clear, location: 0.6)], startPoint: .topLeading, endPoint: .bottomTrailing)
            if glow {
                RadialGradient(colors: [Color(red: 0.95, green: 0.67, blue: 0.24).opacity(0.16), .clear], center: .bottom, startRadius: 0, endRadius: 190)
            }
            ContainerRelativeShape()
                .strokeBorder(LinearGradient(colors: [.white.opacity(0.22), .white.opacity(0.05), .white.opacity(0.10)], startPoint: .top, endPoint: .bottom), lineWidth: 1)
        }
    }
}

// MARK: - Pieces

/// The app's check box: a rounded square, white with a black tick when done.
struct KZCheck: View {
    let on: Bool
    var size: CGFloat = 24
    var body: some View {
        ZStack {
            RoundedRectangle(cornerRadius: size * 0.32, style: .continuous)
                .fill(on ? AnyShapeStyle(LinearGradient(colors: [.white, Color(white: 0.89)], startPoint: .top, endPoint: .bottom))
                         : AnyShapeStyle(LinearGradient(colors: [Color(white: 0.2), Color(white: 0.07)], startPoint: .topLeading, endPoint: .bottomTrailing)))
            RoundedRectangle(cornerRadius: size * 0.32, style: .continuous)
                .strokeBorder(on ? Color.white : Color.white.opacity(0.3), lineWidth: 1.5)
            if on {
                Image(systemName: "checkmark").font(.system(size: size * 0.5, weight: .heavy)).foregroundStyle(Color(white: 0.07))
            }
        }
        .frame(width: size, height: size)
        .shadow(color: on ? .white.opacity(0.35) : .clear, radius: 5)
    }
}

/// A bigger glass check box, for the 66 Day widget.
struct KZGlassCheck: View {
    let on: Bool
    var size: CGFloat = 30
    var body: some View {
        ZStack {
            RoundedRectangle(cornerRadius: size * 0.34, style: .continuous)
                .fill(on ? AnyShapeStyle(LinearGradient(colors: [.white, Color(white: 0.89)], startPoint: .top, endPoint: .bottom))
                         : AnyShapeStyle(LinearGradient(colors: [Color(white: 0.24), Color(white: 0.12)], startPoint: .topLeading, endPoint: .bottomTrailing)))
            RoundedRectangle(cornerRadius: size * 0.34, style: .continuous)
                .strokeBorder(on ? Color.white : Color.white.opacity(0.32), lineWidth: 2)
            if on { Image(systemName: "checkmark").font(.system(size: size * 0.48, weight: .heavy)).foregroundStyle(Color(white: 0.07)) }
        }
        .frame(width: size, height: size)
    }
}

struct KZFlame: View {
    let n: Int
    var body: some View {
        ZStack(alignment: .bottom) {
            // Dec 15 · the founder: the app's flame (gold to orange, warm glow, the count in black). Widgets can't play animations.
            Image(systemName: "flame.fill").font(.system(size: 21))
                .foregroundStyle(LinearGradient(colors: [Color(red: 1, green: 0.88, blue: 0.48), Color(red: 0.98, green: 0.69, blue: 0.24), Color(red: 0.93, green: 0.42, blue: 0.16)], startPoint: .top, endPoint: .bottom))
                .shadow(color: Color(red: 1, green: 0.6, blue: 0.2).opacity(0.55), radius: 5)
            Text("\(n)").font(.system(size: 10, weight: .heavy)).foregroundStyle(Color(red: 0.08, green: 0.04, blue: 0.01)).padding(.bottom, 2)
        }
        .frame(width: 22, height: 26)
    }
}

/// The quit lock: your clean days inside, open from 9 PM.
struct KZLock: View {
    let days: Int
    let open: Bool
    var body: some View {
        ZStack(alignment: .bottom) {
            Image(systemName: open ? "lock.open.fill" : "lock.fill").font(.system(size: 23))
                .foregroundStyle(LinearGradient(colors: [Color(red: 1, green: 0.88, blue: 0.54), Color(red: 0.88, green: 0.65, blue: 0.24)], startPoint: .top, endPoint: .bottom))
            Text("\(days)").font(.system(size: 9, weight: .heavy)).foregroundStyle(Color(red: 0.1, green: 0.07, blue: 0.02)).padding(.bottom, 2.5)
        }
        .frame(width: 26, height: 28)
    }
}

/// Progress, the same water blue as in the app: light on the left, deep on the right, round ends.
struct KZBar: View {
    let p: Double
    var h: CGFloat = 8
    var body: some View {
        GeometryReader { g in
            ZStack(alignment: .leading) {
                Capsule().fill(Color.white.opacity(0.12))
                if p > 0 {
                    Capsule().fill(LinearGradient(colors: [Color(red: 0.431, green: 0.941, blue: 1), Color(red: 0.247, green: 0.663, blue: 1), Color(red: 0.102, green: 0.408, blue: 0.941)], startPoint: .leading, endPoint: .trailing))
                        .frame(width: max(h * 1.5, g.size.width * min(1, p)))
                        .shadow(color: Color(red: 0.25, green: 0.66, blue: 1).opacity(0.5), radius: 4)
                }
            }
        }
        .frame(height: h)
        .accessibilityHidden(true)
    }
}

struct KZRow: View {
    let i: KZItem
    var faded = false
    var body: some View {
        HStack(spacing: 8) {
            Circle().fill(Color(hex: i.col ?? (i.sec == "todo" ? "#B58CF0" : "#8E8E93"))).frame(width: 6, height: 6)
            Text(i.t).font(.system(size: 13.5, weight: .medium)).foregroundStyle(kzInk).lineLimit(1)
            Spacer(minLength: 4)
            if let f = i.fl, f > 0 { KZFlame(n: f) }
            if let s = i.time, !s.isEmpty { Text(s).font(.system(size: 11)).foregroundStyle(kzDim).lineLimit(1) }
            else if let s = i.sub, !s.isEmpty { Text(s).font(.system(size: 11)).foregroundStyle(kzDim).lineLimit(1) }
            Button(intent: KZToggleIntent(key: i.k, on: !i.on)) { KZCheck(on: i.on) }.buttonStyle(.plain)
        }
        .frame(height: 27)
        .opacity(faded ? 0.42 : 1)
    }
}

struct KZQuitRow: View {
    let q: KZQuit
    let evening: Bool
    var body: some View {
        HStack(spacing: 8) {
            Circle().fill(kzGreen).frame(width: 6, height: 6)
            Text(q.t).font(.system(size: 13.5, weight: .medium)).foregroundStyle(kzInk).lineLimit(1)
            Text(q.days == 1 ? "1 day clean" : "\(q.days) days clean").font(.system(size: 11)).foregroundStyle(kzDim).lineLimit(1)
            Spacer(minLength: 4)
            if let a = q.ans {
                Text(a == "clean" ? "Clean today" : "Slipped").font(.system(size: 11.5, weight: .bold)).foregroundStyle(a == "clean" ? kzGreen : kzDim)
                Button(intent: KZQuitIntent(id: q.id, answer: "undo")) { Text("Undo").font(.system(size: 11.5, weight: .semibold)).foregroundStyle(kzDim) }.buttonStyle(.plain)
            } else if evening {
                Button(intent: KZQuitIntent(id: q.id, answer: "clean")) { KZPill(text: "Clean", green: true) }.buttonStyle(.plain)
                Button(intent: KZQuitIntent(id: q.id, answer: "slip")) { KZPill(text: "I slipped", green: false) }.buttonStyle(.plain)
            } else {
                Text("Opens at 9 PM").font(.system(size: 11, weight: .semibold)).foregroundStyle(kzDim)
            }
        }
        .frame(height: 30)
    }
}

struct KZPill: View {
    let text: String
    let green: Bool
    var body: some View {
        Text(text).font(.system(size: 11.5, weight: .bold))
            .foregroundStyle(green ? Color(red: 0.84, green: 1, blue: 0.9) : Color(white: 0.75))
            .padding(.horizontal, 10).frame(height: 26)
            .background(Capsule().fill(LinearGradient(colors: green ? [kzGreen.opacity(0.42), kzGreen.opacity(0.16)] : [Color.white.opacity(0.17), Color.white.opacity(0.05)], startPoint: .top, endPoint: .bottom)))
            .overlay(Capsule().strokeBorder(green ? kzGreen.opacity(0.55) : Color.white.opacity(0.16), lineWidth: 1))
    }
}

struct KZEmpty: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            Text("Kaizen").font(.system(size: 13, weight: .heavy)).foregroundStyle(kzGold)
            Text("Open Kaizen once to fill this in").font(.system(size: 14, weight: .semibold)).foregroundStyle(kzInk)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
    }
}

// MARK: - 66 Day

/// The tree at its stage, from the still pictures in KaizenWidget/oak (all 15 trees).
struct KZOakImage: View {
    let n: Int
    var tree: String? = nil
    var body: some View {
        if let p = Bundle.main.url(forResource: KZOak.file(n, tree), withExtension: "webp") ?? Bundle.main.url(forResource: KZOak.file(n, nil), withExtension: "webp"), let im = UIImage(contentsOfFile: p.path) {
            Image(uiImage: im).resizable().aspectRatio(contentMode: .fit)
                .scaleEffect(KZOak.scale(n), anchor: UnitPoint(x: 0.5, y: 0.96))
                .accessibilityLabel(KZOak.say(n))
        }
    }
}

struct K66Small: View {
    let t: KZToday
    var body: some View {
        VStack(spacing: 2) {
            HStack {
                (Text("Day \(KZOak.day(t.k66))").font(.system(size: 13, weight: .bold)).foregroundStyle(kzInk)
                 + Text(" of 66").font(.system(size: 12, weight: .medium)).foregroundStyle(kzDim)).lineLimit(1).minimumScaleFactor(0.8)
                Spacer(minLength: 4)
                if let k = t.k66Item { Button(intent: KZToggleIntent(key: k.k, on: !k.on)) { KZCheck(on: k.on) }.buttonStyle(.plain) }
            }
            KZOakImage(n: t.k66, tree: t.tree).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .bottom)
        }
    }
}

struct K66Grid: View {
    let t: KZToday
    var body: some View {
        GeometryReader { g in
            let cols = 17, gap: CGFloat = 3
            let s = (g.size.width - gap * CGFloat(cols - 1)) / CGFloat(cols)
            VStack(alignment: .leading, spacing: gap) {
                ForEach(0..<4, id: \.self) { r in
                    HStack(spacing: gap) {
                        ForEach(0..<cols, id: \.self) { c in
                            let d = r * cols + c + 1
                            if d <= 66 { cell(d).frame(width: s, height: s) } else { Color.clear.frame(width: s, height: s) }
                        }
                    }
                }
            }
        }
    }
    @ViewBuilder func cell(_ d: Int) -> some View {
        let shape = RoundedRectangle(cornerRadius: 4, style: .continuous)
        // Dec 15 · the founder: the same squares as the app: gold glass for days done (today's a little brighter), with the same glow
        if d <= t.k66 {
            let now = d == t.k66
            shape.fill(LinearGradient(colors: now ? [Color(red: 1, green: 0.886, blue: 0.478), Color(red: 1, green: 0.839, blue: 0.29)]
                                                  : [Color(red: 0.922, green: 0.827, blue: 0.596), Color(red: 0.922, green: 0.753, blue: 0.333), Color(red: 0.835, green: 0.671, blue: 0.251)],
                                      startPoint: .top, endPoint: .bottom))
                .overlay(shape.inset(by: 0.5).stroke(LinearGradient(colors: [Color.white.opacity(0.5), Color.clear], startPoint: .top, endPoint: .center), lineWidth: 1))
                .shadow(color: Color(red: 0.922, green: 0.753, blue: 0.333).opacity(now ? 0.75 : 0.45), radius: now ? 6 : 4)
        } else {
            let cp = t.checkpoints.contains(d) || d == 66
            shape.fill(Color(red: 0.149, green: 0.149, blue: 0.161))
                .overlay(shape.strokeBorder(cp ? kzGold.opacity(d == 66 ? 1 : 0.8) : Color.clear, lineWidth: 1.4))
        }
    }
}

struct K66Medium: View {
    let t: KZToday
    var body: some View {
        HStack(spacing: 12) {
            KZOakImage(n: t.k66, tree: t.tree).frame(width: 118).frame(maxHeight: .infinity, alignment: .bottom)
            VStack(alignment: .leading, spacing: 8) {
                HStack(spacing: 10) {
                    if let k = t.k66Item { Button(intent: KZToggleIntent(key: k.k, on: !k.on)) { KZGlassCheck(on: k.on) }.buttonStyle(.plain) }
                    else { KZGlassCheck(on: t.k66Today) }
                    Text(t.k66Name.isEmpty ? "Focus Habit" : t.k66Name).font(.system(size: 15, weight: .bold)).foregroundStyle(kzInk).lineLimit(2)
                }
                Text("Day \(KZOak.day(t.k66))").font(.system(size: 20, weight: .heavy)).foregroundStyle(kzInk)
                + Text(" of 66").font(.system(size: 13, weight: .medium)).foregroundStyle(kzDim)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
    }
}

struct K66View: View {
    @Environment(\.widgetFamily) var family
    let entry: KZEntry
    var body: some View {
        Group {
            if let t = entry.today {
                switch family {
                case .systemMedium: K66Medium(t: t)
                case .accessoryCircular:
                    Gauge(value: Double(min(66, t.k66)), in: 0...66) { Text("66") } currentValueLabel: { Text("\(t.k66)") }
                        .gaugeStyle(.accessoryCircularCapacity)
                default: K66Small(t: t)
                }
            } else { KZEmpty() }
        }
        .widgetURL(kzURL("k66"))
        .containerBackground(for: .widget) { KZBackground(glow: true) }
    }
}

// MARK: - Today

struct TodayLarge: View {
    let entry: KZEntry
    var body: some View {
        if let t = entry.today {
            let open = t.openItems, done = t.doneItems, qs = t.quits ?? []
            let openQ = qs.filter { $0.ans == nil }, doneQ = qs.filter { $0.ans != nil }
            let total = t.allItems.count + qs.count, dn = done.count + doneQ.count
            // Dec 15 · the founder: to-dos still open come first; done ones fill whatever room is left under "Done"
            // 10 rows fit on their own; with the "Done" line under them there is room for about 10 and a half
            let openShown = min(open.count, max(0, 10 - openQ.count)), left = 10 - openShown - openQ.count
            let room = left >= 1 ? left : 0
            VStack(alignment: .leading, spacing: 0) {
                // Dec 22 · the founder: a long blue bar on the same line as "1 of 23 done", in place of the orange circle
                VStack(alignment: .leading, spacing: 1) {
                    Text("Today · " + Date().formatted(.dateTime.weekday(.abbreviated).month(.abbreviated).day())).font(.system(size: 12, weight: .bold)).foregroundStyle(kzDim)
                    HStack(alignment: .center, spacing: 14) {
                        Text(total > 0 && dn >= total ? "All done" : "\(dn) of \(total) done").font(.system(size: 19, weight: .heavy)).foregroundStyle(kzInk).lineLimit(1).fixedSize()
                        KZBar(p: total > 0 ? Double(dn) / Double(total) : 0)
                    }
                }
                .padding(.bottom, 4)
                ForEach(open.prefix(openShown), id: \.k) { KZRow(i: $0) }
                ForEach(openQ, id: \.id) { KZQuitRow(q: $0, evening: entry.evening) }
                if dn > 0 && room > 0 {
                    HStack { Text("Done"); Spacer(); Text("\(dn) of \(total)") }
                        .font(.system(size: 11.5, weight: .semibold)).foregroundStyle(kzDim)
                        .padding(.top, 5).overlay(alignment: .top) { Rectangle().fill(Color.white.opacity(0.08)).frame(height: 0.5) }
                    ForEach(doneQ.prefix(room), id: \.id) { KZQuitRow(q: $0, evening: entry.evening).opacity(0.42) }
                    ForEach(done.prefix(max(0, room - doneQ.count)), id: \.k) { KZRow(i: $0, faded: true) }
                }
                Spacer(minLength: 0)
            }
        } else { KZEmpty() }
    }
}

// MARK: - To-dos

struct TodosMedium: View {
    let t: KZToday
    var body: some View { ListMedium(title: "To-dos", all: t.todos, none: "No to-dos today") }
}

/// One wide list you can check off: To-dos, Goals and Habits (Dec 22 · the founder).
struct ListMedium: View {
    let title: String
    let all: [KZItem]
    let none: String
    var body: some View {
        let open = all.filter { !$0.on }
        VStack(alignment: .leading, spacing: 2) {
            // Dec 22 · the founder: the blue bar from the big Today widget, on every list
            HStack(alignment: .center, spacing: 10) {
                Text(title).font(.system(size: 13, weight: .bold)).foregroundStyle(kzInk).lineLimit(1).fixedSize()
                KZBar(p: all.isEmpty ? 0 : Double(all.count - open.count) / Double(all.count), h: 7)
                Text("\(all.count - open.count) of \(all.count)").font(.system(size: 12, weight: .semibold)).foregroundStyle(kzDim).lineLimit(1).fixedSize()
            }
            .padding(.bottom, 2)
            if open.isEmpty {
                Spacer()
                Text(all.isEmpty ? none : "All \(all.count) done today.").font(.system(size: 14, weight: .semibold)).foregroundStyle(kzInk)
                Spacer()
            } else {
                ForEach(open.prefix(4), id: \.k) { KZRow(i: $0) }
                Spacer(minLength: 0)
            }
        }
    }
}

// MARK: - Quick note, Journal, Streak, Who you're becoming, Next up

let kzBlues = [Color(red: 0.373, green: 0.863, blue: 1), Color(red: 0.247, green: 0.663, blue: 1), Color(red: 0.102, green: 0.408, blue: 0.941)]

/// Dec 22 · the founder: the same symbol as Quick note in the app's logo menu, a microphone with a pencil through it.
/// Drawn from the app's own 24 x 24 picture.
struct KZMicPen: View {
    var size: CGFloat = 40
    var body: some View {
        Canvas { ctx, sz in
            let k = sz.width / 24
            func pt(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: x * k, y: y * k) }
            func line(_ w: CGFloat) -> StrokeStyle { StrokeStyle(lineWidth: w * k, lineCap: .round, lineJoin: .round) }
            var mic = Path(roundedRect: CGRect(x: 8.5 * k, y: 2.5 * k, width: 7 * k, height: 12 * k), cornerRadius: 3.5 * k)
            mic.move(to: pt(5.5, 11.5)); mic.addArc(center: pt(12, 11.5), radius: 6.5 * k, startAngle: .degrees(180), endAngle: .degrees(0), clockwise: true)
            mic.move(to: pt(12, 18)); mic.addLine(to: pt(12, 21.5)); mic.move(to: pt(9, 21.5)); mic.addLine(to: pt(15, 21.5))
            var pen = Path()
            pen.move(to: pt(20.3, 4.2)); pen.addLine(to: pt(19.3, 3.2)); pen.addQuadCurve(to: pt(17.6, 3.2), control: pt(18.45, 2.5))
            pen.addLine(to: pt(5, 15.8)); pen.addLine(to: pt(4, 20)); pen.addLine(to: pt(8.2, 19)); pen.addLine(to: pt(20.8, 6.4))
            pen.addQuadCurve(to: pt(20.3, 4.2), control: pt(21.5, 5.4)); pen.closeSubpath()
            ctx.stroke(mic, with: .color(.white), style: line(1.9))
            ctx.blendMode = .destinationOut; ctx.stroke(pen, with: .color(.black), style: line(4.4)); ctx.fill(pen, with: .color(.black))
            ctx.blendMode = .normal
            pen.move(to: pt(16.6, 4.9)); pen.addLine(to: pt(19.1, 7.4)); ctx.stroke(pen, with: .color(.white), style: line(1.7))
        }
        .frame(width: size, height: size)
        .compositingGroup()
    }
}

/// A clear glass circle with the symbol in it, nothing else.
struct KZNoteMark: View {
    var size: CGFloat = 84
    var body: some View {
        ZStack {
            Circle().fill(LinearGradient(colors: [.white.opacity(0.20), .white.opacity(0.06)], startPoint: .topLeading, endPoint: .bottomTrailing))
            Circle().strokeBorder(LinearGradient(colors: [.white.opacity(0.55), .white.opacity(0.10), .white.opacity(0.22)], startPoint: .top, endPoint: .bottom), lineWidth: 1)
            KZMicPen(size: size * 0.5)
        }
        .frame(width: size, height: size)
        .shadow(color: .black.opacity(0.45), radius: 10, y: 5)
    }
}

struct NoteSmall: View {
    var body: some View {
        KZNoteMark()
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .accessibilityElement(children: .ignore).accessibilityLabel("Quick note")
    }
}

struct JournalSmall: View {
    let t: KZToday
    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack {
                Text("Tonight").font(.system(size: 12, weight: .bold)).foregroundStyle(Color(red: 0.85, green: 0.7, blue: 0.42))
                Spacer()
                Image(systemName: "book.closed.fill").font(.system(size: 18)).foregroundStyle(LinearGradient(colors: [Color(white: 0.95), Color(white: 0.55)], startPoint: .top, endPoint: .bottom))
            }
            Text((t.prompt ?? "").isEmpty ? "How was today?" : t.prompt!).font(.system(size: 15, weight: .bold)).foregroundStyle(kzInk).lineLimit(4).minimumScaleFactor(0.85)
            Spacer(minLength: 0)
            Text("1 min").font(.system(size: 12)).foregroundStyle(kzDim)
        }
    }
}

struct StreakSmall: View {
    let t: KZToday
    var body: some View {
        let ladder = [0, 3, 6, 14, 25, 40, 50, 66, 90, 120, 150, 180, 210, 250, 330, 365]
        let m = t.nextMedal ?? (ladder.first { $0 > t.streak } ?? 365)
        let prev = ladder.last { $0 <= t.streak } ?? 0
        let p = m > prev ? Double(t.streak - prev) / Double(m - prev) : 1
        VStack(alignment: .leading, spacing: 3) {
            Text("Streak").font(.system(size: 12, weight: .bold)).foregroundStyle(kzDim)
            HStack(spacing: 6) {
                Image(systemName: "flame.fill").font(.system(size: 30))
                    .foregroundStyle(LinearGradient(colors: [Color(red: 1, green: 0.84, blue: 0.3), Color(red: 0.88, green: 0.21, blue: 0.1)], startPoint: .top, endPoint: .bottom))
                Text("\(t.streak)").font(.system(size: 42, weight: .heavy)).foregroundStyle(kzInk).minimumScaleFactor(0.6).lineLimit(1)
            }
            Text("days in a row").font(.system(size: 12)).foregroundStyle(kzDim)
            Spacer(minLength: 0)
            KZBar(p: p, h: 6)
            Text("\(max(0, m - t.streak)) days to \(m)").font(.system(size: 11.5)).foregroundStyle(kzDim).lineLimit(1).minimumScaleFactor(0.8)
        }
    }
}

struct WhoMedium: View {
    let t: KZToday
    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text("Who you're becoming").font(.system(size: 12, weight: .bold)).foregroundStyle(kzDim)
            Spacer(minLength: 0)
            if let b = t.bio, !b.isEmpty {
                // Dec 15 · the founder: fits about 30 words at full size, shrinks to fit up to about 45
                Text(b).font(.system(size: 17, weight: .heavy)).foregroundStyle(kzInk).lineLimit(5).minimumScaleFactor(0.62)
            } else {
                Text("Write who you're becoming on the Me page.").font(.system(size: 16, weight: .bold)).foregroundStyle(kzInk)
            }
            Spacer(minLength: 0)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

/// Dec 22 · the founder: "add the quote of the day as a widget". The same quote as the card in Kaizen.
struct QuoteView: View {
    let q: KZQuote
    let family: WidgetFamily
    var body: some View {
        if family == .accessoryRectangular {
            VStack(alignment: .leading, spacing: 1) {
                Text(q.q).font(.system(size: 13, weight: .semibold)).lineLimit(3).minimumScaleFactor(0.75)
                if let a = q.a, !a.isEmpty { Text(a).font(.system(size: 11, weight: .medium)).opacity(0.7).lineLimit(1) }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        } else {
            let small = family == .systemSmall
            VStack(alignment: .leading, spacing: 0) {
                Image(systemName: "quote.opening").font(.system(size: small ? 15 : 18, weight: .bold)).foregroundStyle(kzGold)
                Spacer(minLength: 6)
                Text(q.q).font(.system(size: small ? 16 : 20, weight: .bold)).foregroundStyle(kzInk)
                    .lineLimit(small ? 6 : 4).minimumScaleFactor(0.65).layoutPriority(1)
                Spacer(minLength: 6)
                if let a = q.a, !a.isEmpty { Text(a).font(.system(size: small ? 11.5 : 13, weight: .semibold)).foregroundStyle(kzDim).lineLimit(1).minimumScaleFactor(0.7) }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        }
    }
}
struct QuoteEntryView: View {
    @Environment(\.widgetFamily) var family
    let entry: KZEntry
    var body: some View {
        Group {
            if let q = entry.today?.quote { QuoteView(q: q, family: family) }
            else if family == .accessoryRectangular { Text("Open Kaizen") } else { KZEmpty() }
        }
        .widgetURL(kzURL("quote"))
        .containerBackground(for: .widget) { if family == .accessoryRectangular { Color.clear } else { KZBackground(glow: true) } }
    }
}

struct NextRect: View {
    let t: KZToday
    var body: some View {
        VStack(alignment: .leading, spacing: 1) {
            Text("Next up").font(.system(size: 11, weight: .semibold)).opacity(0.7)
            Text(t.next.isEmpty ? "All clear" : t.next).font(.system(size: 14, weight: .bold)).lineLimit(1)
            if !t.nextWhen.isEmpty { Text(t.nextWhen).font(.system(size: 12, weight: .semibold)).opacity(0.75).lineLimit(1) }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

// MARK: - Widgets

/// Kept as "KaizenWidget" so a 66 Day widget already on someone's Home Screen keeps working.
struct KaizenWidget: Widget {
    let kind = "KaizenWidget"
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: Provider()) { K66View(entry: $0) }
            .configurationDisplayName("Focus Habit")
            .description("Your tree and today\u{2019}s check-off.")
            .supportedFamilies([.systemSmall, .systemMedium, .accessoryCircular])
    }
}

struct KZTodayWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "KZToday", provider: Provider()) { e in
            TodayLarge(entry: e).widgetURL(kzURL("today")).containerBackground(for: .widget) { KZBackground() }
        }
        .configurationDisplayName("Today")
        .description("Everything on Today. Check things off right from here.")
        .supportedFamilies([.systemLarge])
    }
}

struct KZTodosWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "KZTodos", provider: Provider()) { e in
            Group { if let t = e.today { TodosMedium(t: t) } else { KZEmpty() } }
                .widgetURL(kzURL("todos")).containerBackground(for: .widget) { KZBackground() }
        }
        .configurationDisplayName("To-dos")
        .description("Today's to-dos. Check them off right from here.")
        .supportedFamilies([.systemMedium])
    }
}

struct KZGoalsWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "KZGoals", provider: Provider()) { e in
            Group { if let t = e.today { ListMedium(title: "Goals", all: t.goals, none: "No goals today") } else { KZEmpty() } }
                .widgetURL(kzURL("goals")).containerBackground(for: .widget) { KZBackground() }
        }
        .configurationDisplayName("Goals")
        .description("Today's goals. Check them off right from here.")
        .supportedFamilies([.systemMedium])
    }
}
struct KZHabitsWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "KZHabits", provider: Provider()) { e in
            Group { if let t = e.today { ListMedium(title: "Habits", all: t.habits, none: "No habits today") } else { KZEmpty() } }
                .widgetURL(kzURL("habits")).containerBackground(for: .widget) { KZBackground() }
        }
        .configurationDisplayName("Habits")
        .description("Today's habits. Check them off right from here.")
        .supportedFamilies([.systemMedium])
    }
}
struct KZNoteWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "KZNote", provider: Provider()) { _ in KZNoteEntry() }
            .configurationDisplayName("Quick note")
            .description("One tap to talk or type a note.")
            .supportedFamilies([.systemSmall, .accessoryCircular])
    }
}

struct KZNoteEntry: View {
    @Environment(\.widgetFamily) var family
    var body: some View {
        Group {
            if family == .accessoryCircular {
                ZStack { AccessoryWidgetBackground(); KZMicPen(size: 30) }.accessibilityElement(children: .ignore).accessibilityLabel("Quick note")
            } else { NoteSmall() }
        }
        .widgetURL(kzURL("note"))
        .containerBackground(for: .widget) { KZBackground() }
    }
}

struct KZJournalWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "KZJournal", provider: Provider()) { e in
            Group { if let t = e.today { JournalSmall(t: t) } else { KZEmpty() } }
                .widgetURL(kzURL("journal"))
                .containerBackground(for: .widget) { KZBackground(glow: true) }   // Dec 15 · the founder: black glass like the rest
        }
        .configurationDisplayName("Journal")
        .description("Tonight's prompt. Tap to write.")
        .supportedFamilies([.systemSmall])
    }
}

struct KZStreakWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "KZStreak", provider: Provider()) { e in
            Group { if let t = e.today { StreakSmall(t: t) } else { KZEmpty() } }
                .widgetURL(kzURL("k66")).containerBackground(for: .widget) { KZBackground(glow: true) }
        }
        .configurationDisplayName("Streak")
        .description("Days in a row and your next medal.")
        .supportedFamilies([.systemSmall])
    }
}

struct KZWhoWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "KZWho", provider: Provider()) { e in
            Group { if let t = e.today { WhoMedium(t: t) } else { KZEmpty() } }
                .widgetURL(kzURL("me")).containerBackground(for: .widget) { KZBackground(glow: true) }
        }
        .configurationDisplayName("Who you're becoming")
        .description("Your line from the Me page.")
        .supportedFamilies([.systemMedium])
    }
}

struct KZQuoteWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "KZQuote", provider: Provider()) { QuoteEntryView(entry: $0) }
            .configurationDisplayName("Quote of the day")
            .description("A new quote every day. Tap to reflect on it.")
            .supportedFamilies([.systemSmall, .systemMedium, .accessoryRectangular])
    }
}

struct KZNextWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "KZNext", provider: Provider()) { e in
            Group { if let t = e.today { NextRect(t: t) } else { Text("Open Kaizen") } }
                .widgetURL(kzURL("todos")).containerBackground(for: .widget) { Color.clear }
        }
        .configurationDisplayName("Next up")
        .description("What's next on today's list.")
        .supportedFamilies([.accessoryRectangular])
    }
}
