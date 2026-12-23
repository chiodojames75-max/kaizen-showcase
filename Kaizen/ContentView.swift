//  ContentView.swift — Kaizen for iPhone
//
//  What this app does:
//  • Kaizen lives inside the app (the Web.bundle folder). No Shopify, no internet needed, opens instantly.
//  • To update the app, replace Web.bundle with a new build and press Run again.
//  • Real reminders: the Reminders button in Kaizen now schedules iPhone notifications
//    (morning nudge + an 8 PM rescue that is skipped on days you finish every goal).
//  • Real haptics on every check-off, and Back up / Share open the iPhone share sheet.
//  • Your animals can talk: Apple's on-device model (iPhone 15 Pro or newer, iOS 26+) writes their
//    little questions from your goals. Private, free, no internet. Other iPhones use written lines.

import SwiftUI
import WebKit
import UIKit
import AVFoundation
import AudioToolbox
import UserNotifications
import StoreKit
import AuthenticationServices
import CryptoKit
import Contacts
import ContactsUI
import MessageUI
import Security
import VisionKit
import Speech
import WidgetKit
#if canImport(FoundationModels)
import FoundationModels
#endif

// Kaizen runs from files inside the app, served at kaizen://app/ so its saved data has one stable home.
let kaizenHome = URL(string: "kaizen://app/")!

// Backgrounds (dark only since Oct 23; the colours still resolve correctly if a light style is ever added back)
let kzBackground = UIColor.black   // Dec 12 · the founder: opening Achievements flashed white. With the phone in Light Mode this was light grey; the app is always dark, so it is always black now.   // Nov 14 (the founder: "change the background back to black"): pure black, same as the pages (kzsimple-1114.css)
let kzRaised = UIColor { $0.userInterfaceStyle == .light ? .white : UIColor(red: 28 / 255, green: 28 / 255, blue: 30 / 255, alpha: 1) }
// Oct 21: two-tone black split down the middle (same line as the logo's seam): left pure black, right a touch lighter
let kzBackgroundRight = kzBackground   // Oct 22 (later): one colour, no two-tone
let kzGold = UIColor(red: 235 / 255, green: 188 / 255, blue: 70 / 255, alpha: 1)   // Dec 13 · the founder: the accent is gold now (#EBBC46); was orange #FF6A1A

struct ContentView: View {
    // Dec 22 · the founder: "the logo is there, and as soon as it's loaded it gets bigger and bigger until it's out of the screen and
    // you're just in the app". The logo is iOS's own launch picture, then this same picture in the same place, and it opens the
    // moment Today has drawn: no shortest wait, nothing draws itself first. (Was: 0.8 s at least, then a fade.)
    @State private var launched = false
    @State private var painted = false
    var body: some View {
        ZStack {
            KaizenWeb()
                .ignoresSafeArea()
                .background(HStack(spacing: 0) { Color(kzBackground); Color(kzBackgroundRight) }.ignoresSafeArea())
            if !launched {
                KaizenLaunchDoor(open: painted) { launched = true }
                    .ignoresSafeArea()
                    .allowsHitTesting(false)
                    .zIndex(2)
            }
        }
        .preferredColorScheme(.dark)   // Oct 23: light mode removed (the founder); the app is dark only
        .onReceive(NotificationCenter.default.publisher(for: .kzFirstPaint)) { _ in painted = true }
        // a slow start keeps the logo up, never an empty page; this is only for a page that can't draw at all (was 4.5 s, which
        // opened onto black on a slow phone)
        .task {
            try? await Task.sleep(nanoseconds: 12_000_000_000)
            painted = true
        }
    }
}

/// The launch logo. It stands exactly where iOS's launch screen shows it (LaunchMark, 96 pt, the middle of the screen), then
/// grows from the middle of the triangle until it has left the screen, fading as it goes, while the app settles in behind it.
/// Core Animation runs it outside the app's main thread, so loading work can't make it stutter.
struct KaizenLaunchDoor: UIViewRepresentable {
    let open: Bool
    let done: () -> Void
    func makeUIView(context: Context) -> KaizenLaunchView { KaizenLaunchView() }
    func updateUIView(_ v: KaizenLaunchView, context: Context) { if open { v.play(done) } }
}
final class KaizenLaunchView: UIView {
    private let back = CALayer(), mark = CALayer()
    private let size = CGSize(width: 96, height: 86)
    private let hole = CGPoint(x: 0.4795, y: 0.6654)   // the middle of the triangle's opening
    private var played = false
    override init(frame: CGRect) {
        super.init(frame: frame)
        isUserInteractionEnabled = false
        isAccessibilityElement = false
        back.backgroundColor = kzBackground.cgColor
        mark.contents = UIImage(named: "LaunchMark")?.cgImage
        mark.minificationFilter = .trilinear
        mark.anchorPoint = hole
        mark.bounds = CGRect(origin: .zero, size: size)
        layer.addSublayer(back)
        layer.addSublayer(mark)
        // a large copy, so the logo stays sharp while it grows
        Task { [weak self] in
            guard let big = await UIImage(named: "LaunchMarkBig")?.byPreparingForDisplay(), let self, !self.played else { return }
            CATransaction.begin(); CATransaction.setDisableActions(true)
            self.mark.contents = big.cgImage
            CATransaction.commit()
        }
    }
    required init?(coder: NSCoder) { fatalError() }
    override func layoutSubviews() {
        super.layoutSubviews()
        CATransaction.begin(); CATransaction.setDisableActions(true)
        back.frame = bounds
        mark.position = CGPoint(x: bounds.midX + (hole.x - 0.5) * size.width, y: bounds.midY + (hole.y - 0.5) * size.height)
        CATransaction.commit()
    }
    func play(_ done: @escaping () -> Void) {
        guard !played else { return }
        played = true
        // Dec 16: a fresh install hands over at once (setup's own big logo sits right under this one). Reduce Motion: a short fade.
        let handOff = UserDefaults.standard.string(forKey: "kzSkel") == nil
        if handOff || UIAccessibility.isReduceMotionEnabled {
            UIView.animate(withDuration: handOff ? 0.12 : 0.2, animations: { self.alpha = 0 }, completion: { _ in done() })
            return
        }
        let time = 0.46, steps = 24
        func frames(_ key: String, _ f: (Double) -> Double) -> CAKeyframeAnimation {
            let a = CAKeyframeAnimation(keyPath: key)
            a.values = (0...steps).map { f(Double($0) / Double(steps)) }
            a.duration = time; a.fillMode = .forwards; a.isRemovedOnCompletion = false
            return a
        }
        func ease(_ t: Double, _ a: Double, _ b: Double) -> Double { let x = min(1, max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x) }
        CATransaction.begin()
        CATransaction.setCompletionBlock(done)
        mark.add(frames("transform.scale") { exp(log(30) * pow($0, 1.7)) }, forKey: "grow")
        mark.add(frames("opacity") { 1 - ease($0, 0.25, 0.95) }, forKey: "fade")
        back.add(frames("opacity") { 1 - ease($0, 0.12, 0.7) }, forKey: "fade")
        // the app itself comes forward the last little bit (only the picture moves; the page's layout never changes)
        if let app = KaizenTabs.current?.view.layer {
            let s = CASpringAnimation(keyPath: "transform.scale")
            s.fromValue = 0.93; s.toValue = 1; s.mass = 1; s.stiffness = 210; s.damping = 26; s.duration = s.settlingDuration
            app.add(s, forKey: "kzSpawn")
        }
        CATransaction.commit()
        #if DEBUG
        print("KZLAUNCH open")
        #endif
    }
}

/// Dec 21 · the founder (QA 8): the iPhone's text size, handed to the web pages. Normal and smaller sizes look exactly as before.
/// The accessibility sizes stop at the largest standard size, which every screen has been checked at.
@MainActor
enum KaizenTextSize {
    static var percent: Int {
        switch UIApplication.shared.preferredContentSizeCategory {
        case .extraLarge: return 112
        case .extraExtraLarge: return 124
        case .extraExtraExtraLarge: return 135
        case .accessibilityMedium, .accessibilityLarge, .accessibilityExtraLarge,
             .accessibilityExtraExtraLarge, .accessibilityExtraExtraExtraLarge: return 135
        default: return 100
        }
    }
    static let atLaunch = percent
    static var apply: String { "window.__kzText&&window.__kzText(\(percent));0" }
    static var script: String { page.replacingOccurrences(of: "__N__", with: String(atLaunch)) }
    private static let page = #"""
    (function(){window.__kzText=function(n){n=Math.max(100,Math.min(135,+n||100));window.__kzTextN=n;var d=document.documentElement;if(!d){new MutationObserver(function(m,o){if(document.documentElement){o.disconnect();window.__kzText(window.__kzTextN)}}).observe(document,{childList:true});return}var s=document.getElementById('kz-textscale');if(!s){s=document.createElement('style');s.id='kz-textscale';d.appendChild(s)}var t=n>100?'html{-webkit-text-size-adjust:'+n+'%!important;text-size-adjust:'+n+'%!important}':'';if(s.textContent!==t)s.textContent=t;d.classList.toggle('kz-bigtext',n>100)};window.__kzText(__N__)})();
    """#
}

/// The mark from the app's own SVG (viewBox 64…136 × 60…122): M64 122 H136 L100 60 L82 91, drawn in reverse.
struct KaizenMark: Shape {
    func path(in r: CGRect) -> Path {
        let sx = r.width / 72, sy = r.height / 62
        func pt(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: r.minX + (x - 64) * sx, y: r.minY + (y - 60) * sy) }
        var p = Path()
        p.move(to: pt(82, 91))
        p.addLine(to: pt(100, 60))
        p.addLine(to: pt(136, 122))
        p.addLine(to: pt(64, 122))
        return p
    }
}

extension Notification.Name {
    /// Posted when the screen you're looking at has finished drawing (the web page's "painted").
    static let kzFirstPaint = Notification.Name("kzFirstPaint")
}

/// The launch skeleton: the same shapes and positions as Today (header, progress ring card, Kaizen 66 card, Habits, Goals,
/// To-dos), pinned to the top safe area and the 20 pt side margins, so it lines up on every iPhone size.
/// Dec 4 · the founder: redrawn to match Today as it looks now. Dec 12: again (Next up, glass squares).
struct KaizenLaunchSkeleton: View {
    private let block = Color(red: 28 / 255, green: 28 / 255, blue: 30 / 255)    // #1C1C1E
    private let faint = Color(red: 22 / 255, green: 22 / 255, blue: 24 / 255)    // #161618
    private let card = Color(red: 17 / 255, green: 17 / 255, blue: 17 / 255)     // #111111
    private let warm = Color(red: 39 / 255, green: 32 / 255, blue: 16 / 255)     // dim gold (Dec 13)
    private let warmLine = Color(red: 68 / 255, green: 57 / 255, blue: 29 / 255) // dim gold edge
    private let orange = Color(red: 88 / 255, green: 72 / 255, blue: 32 / 255)   // dim gold (Dec 13)
    private let line = Color(red: 26 / 255, green: 26 / 255, blue: 28 / 255)     // #1A1A1C

    // Dec 12 · the founder: redrawn to match Today as it is now: header, Quick note and Journal pills, Next up with its glass
    // square, the 66 Day Challenge card, To-dos with the add row, and Tonight. Sizes measured from the page (393 pt wide).
    var body: some View {
        ZStack(alignment: .top) {
            Color(kzBackground).ignoresSafeArea()
            VStack(alignment: .leading, spacing: 0) {
                // header: "Today", date, the Kaizen mark, the orange +
                HStack(spacing: 10) {
                    bar(58, 20, block); bar(86, 11, faint)
                    Spacer(minLength: 0)
                    Circle().fill(faint).frame(width: 26, height: 26).padding(.trailing, 10)
                    Circle().fill(orange).frame(width: 40, height: 40)
                }
                .frame(height: 48).padding(.top, 2)
                // Quick note + Journal pills
                HStack(spacing: 10) {
                    Capsule().fill(card).overlay { bar(80, 12, faint) }.frame(height: 40)
                    Capsule().fill(card).overlay { bar(66, 12, faint) }.frame(height: 40)
                }
                .padding(.top, 6)
                // Dec 13 · the founder: "update the loading skeleton to what the Today page looks like now". Today sends its own
                // layout (which sections, in his order, and how many rows show); the skeleton draws exactly that.
                if let secs = Self.saved(), !secs.isEmpty {
                    ForEach(Array(secs.enumerated()), id: \.offset) { _, sc in skelSection(sc) }
                } else {
                    heading(150).padding(.top, 22)
                    gridCard(186).padding(.top, 8)
                    heading(66).padding(.top, 22)
                    listCard([150, 120, 170])
                    heading(70).padding(.top, 22)
                    listCard([130, 90])
                }
                Spacer(minLength: 0)
            }
            .padding(.horizontal, 20)
        }
        .accessibilityHidden(true)
    }

    struct Sec { let k: String; let n: Int; let h: CGFloat; let t: CGFloat }
    static func saved() -> [Sec]? {
        guard let s = UserDefaults.standard.string(forKey: "kzSkel"), let d = s.data(using: .utf8),
              let arr = try? JSONSerialization.jsonObject(with: d) as? [[String: Any]] else { return nil }
        return arr.prefix(6).map { o in
            Sec(k: o["k"] as? String ?? "list", n: min(6, max(1, (o["n"] as? NSNumber)?.intValue ?? 2)),
                h: CGFloat(min(320, max(44, (o["h"] as? NSNumber)?.doubleValue ?? 120))), t: CGFloat(min(220, max(40, (o["t"] as? NSNumber)?.doubleValue ?? 90))))
        }
    }
    @ViewBuilder private func skelSection(_ sc: Sec) -> some View {
        heading(sc.t).padding(.top, 22)
        switch sc.k {
        case "grid": gridCard(sc.h).padding(.top, 8)
        case "card": RoundedRectangle(cornerRadius: 22, style: .continuous).fill(card)
                .overlay(alignment: .topLeading) { VStack(alignment: .leading, spacing: 9) { bar(150, 16, block); bar(200, 11, faint) }.padding(16) }
                .frame(height: sc.h).padding(.top, 8)
        default: listCard((0..<sc.n).map { [150, 120, 170, 110, 140, 95][$0 % 6] })
        }
    }
    private func gridCard(_ h: CGFloat) -> some View {
        RoundedRectangle(cornerRadius: 22, style: .continuous).fill(card)
            .overlay(alignment: .topLeading) {
                VStack(alignment: .leading, spacing: 10) {
                    HStack(spacing: 12) { RoundedRectangle(cornerRadius: 9, style: .continuous).fill(block).frame(width: 30, height: 30); VStack(alignment: .leading, spacing: 6) { bar(150, 14, block); bar(190, 10, faint) } }
                    VStack(spacing: 5) { ForEach(0..<5, id: \.self) { _ in HStack(spacing: 5) { ForEach(0..<14, id: \.self) { _ in RoundedRectangle(cornerRadius: 4, style: .continuous).fill(faint).aspectRatio(1, contentMode: .fit) } } } }
                }.padding(16)
            }
            .frame(height: h).clipped()
    }
    private func listCard(_ ws: [CGFloat]) -> some View {
        VStack(spacing: 0) {
            ForEach(Array(ws.enumerated()), id: \.offset) { i, w in
                HStack(spacing: 14) {
                    RoundedRectangle(cornerRadius: 7, style: .continuous).stroke(block, lineWidth: 2).frame(width: 24, height: 24)
                    bar(w, 15, block)
                    Spacer(minLength: 0)
                }
                .frame(height: 52)
                .overlay(alignment: .bottom) { if i < ws.count - 1 { line.frame(height: 1).padding(.leading, 38) } }
            }
        }
        .padding(.horizontal, 16)
        .background(RoundedRectangle(cornerRadius: 20, style: .continuous).fill(card))
        .padding(.top, 8)
    }
    private func heading(_ w: CGFloat) -> some View {
        HStack { bar(w, 20, block); Spacer(minLength: 0); bar(12, 7, faint) }.frame(height: 30)
    }
    private func row(_ w: CGFloat, trailing: Bool, last: Bool) -> some View {
        HStack(spacing: 14) {
            Circle().stroke(block, lineWidth: 2).frame(width: 26, height: 26)
            bar(w, 15, block)
            Spacer(minLength: 0)
            if trailing { Circle().fill(orange).frame(width: 22, height: 22) }
        }
        .padding(.horizontal, 14).frame(height: 52)
        .overlay(alignment: .bottom) { if !last { line.frame(height: 1).padding(.leading, 54).padding(.trailing, 14) } }
    }

    private func section(rows: [CGFloat], heading: CGFloat) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            bar(heading, 20, block).frame(height: 30, alignment: .leading)
            VStack(spacing: 0) {
                ForEach(Array(rows.enumerated()), id: \.offset) { i, w in
                    HStack(spacing: 14) {
                        Circle().stroke(block, lineWidth: 2).frame(width: 26, height: 26)
                        bar(w, 15, block)
                        Spacer(minLength: 0)
                    }
                    .frame(height: 52)
                    .overlay(alignment: .bottom) { if i < rows.count - 1 { line.frame(height: 1).padding(.leading, 40) } }
                }
            }
            .padding(.horizontal, 14)
            .background(RoundedRectangle(cornerRadius: 18, style: .continuous).fill(card))
            .padding(.top, 10)
        }
    }

    private func bar(_ w: CGFloat, _ h: CGFloat, _ c: Color) -> some View {
        RoundedRectangle(cornerRadius: 7, style: .continuous).fill(c).frame(width: w, height: h)
    }
}

// MARK: - The web view

struct KaizenWeb: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -> KaizenTabs { KaizenTabs() }
    func updateUIViewController(_ controller: KaizenTabs, context: Context) {}
}

/// One Kaizen screen (one web page) inside a tab's stack.
@MainActor
// Dec 3 · the founder: "make it so every time I open something, it overlays on top of [the tab bar] so it doesn't keep glitching in and out,
// and so it doesn't have that extra space at the bottom for all of the little cards that pop up."
// A page can't draw over Apple's tab bar (it's a native view on top of the page), so while a sheet or pop-up is open the
// page shows a picture of the tab bar in the same spot, under the sheet and its dimming, and the real bar is hidden at once
// underneath it (no fade). The swap is invisible because the picture is identical. While the picture stands in, the page's
// bottom safe area is the phone's own (34 pt), not the phone's plus the tab bar's, so sheets lose the empty band at the bottom.
/// Dec 12 · the founder: friend requests and accepts as phone notifications (sent by the server's kz-push function).
/// The Friends page asks for this once you're signed in; the phone's push address goes back to the page, which saves it.
enum KaizenPush {
    #if DEBUG
    static let env = "dev"      // builds run from Xcode talk to Apple's test push server
    #else
    static let env = "prod"     // TestFlight and App Store
    #endif
    static var token: String? { UserDefaults.standard.string(forKey: "kz.push.tok") }
    @MainActor static func register() {
        Task { @MainActor in
            // Dec 15 · the founder: signing in during setup made iOS ask about notifications in the middle of setup. Signing in
            // now only registers the phone (a push token needs no permission). The one ask comes from Kaizen's own
            // reminders pop-up after the tour; once that's allowed, friend notifications show too.
            UIApplication.shared.registerForRemoteNotifications()
            if let t = token { deliver(t) }
        }
    }
    static func received(_ hex: String) {
        UserDefaults.standard.set(hex, forKey: "kz.push.tok")
        Task { @MainActor in deliver(hex) }
    }
    @MainActor static func deliver(_ hex: String) {
        guard hex.allSatisfy({ $0.isHexDigit }) else { return }
        KaizenTabs.current?.runEverywhere("window.__kzPushToken&&__kzPushToken('\(hex)','\(env)');0")
    }
}

final class KZWebView: WKWebView {
    // Dec 11 · the founder: so Safari's Web Inspector on the Mac can time check-offs on the real phone. Only in builds run from
    // Xcode (Debug); TestFlight and App Store builds are Release, where pages stay closed to the inspector.
    override init(frame: CGRect, configuration: WKWebViewConfiguration) {
        super.init(frame: frame, configuration: configuration)
        #if DEBUG
        isInspectable = true
        #endif
    }
    required init?(coder: NSCoder) { super.init(coder: coder) }

    var hasBar = false          // a tab's main screen (the tab bar shows under it)
    var deviceBottom = false {  // true while the bar picture stands in for the tab bar
        didSet { if deviceBottom != oldValue { safeAreaInsetsDidChange(); setNeedsLayout() } }
    }
    override var safeAreaInsets: UIEdgeInsets {
        var i = super.safeAreaInsets
        if deviceBottom, let w = window { i.bottom = min(i.bottom, w.safeAreaInsets.bottom) }
        // Dec 14 · the founder ("it jumps down a little when you switch pages"): the tab screens are built ahead of time, before
        // they are on screen, when iOS still reports no top edge for them. The page laid out its header with no room for the
        // status bar, then the first time you opened the tab the real top edge arrived and everything slid down. Use the
        // phone's own top edge from the start.
        if i.top < 1, let wt = (window ?? UIApplication.shared.connectedScenes.compactMap({ ($0 as? UIWindowScene)?.keyWindow }).first)?.safeAreaInsets.top, wt > 0 { i.top = wt }
        // Dec 14 · the founder (goal page jumped up and down near the bottom): a deeper page has no tab bar, so its bottom edge is
        // always just the phone's own. While the tab bar shrank or grew behind it, iOS kept nudging this number, the page's
        // bottom space changed size mid-scroll, and the scroll position snapped back and forth.
        if !hasBar, let w = window { i.bottom = w.safeAreaInsets.bottom }
        return i
    }
    static let barShim = #"""
(function(){
if(window.__kzBar)return;
var img=null,state='idle',seen=[],rect=null,frozen=false,tries=0;
function el(){if(img&&img.isConnected)return img;img=document.createElement('img');img.id='kz-barshot';img.alt='';img.setAttribute('aria-hidden','true');img.style.cssText='position:fixed;display:none;pointer-events:none;margin:0;padding:0;border:0;max-width:none;max-height:none;transform:none;filter:none;opacity:1;box-shadow:none;background:transparent';return img;}
function px(v){var d=document.createElement('div');d.style.cssText='position:fixed;left:0;top:0;width:1px;visibility:hidden;pointer-events:none;height:'+v;(document.body||document.documentElement).appendChild(d);var h=d.getBoundingClientRect().height;d.remove();return h;}
function zi(e){var z=parseInt(getComputedStyle(e).zIndex,10);return isNaN(z)?0:z;}
function hits(r){return rect&&r.width>0&&r.height>0&&r.top<rect.y+rect.h&&r.bottom>rect.y&&r.left<rect.x+rect.w&&r.right>rect.x;}
function shown(e){if(!e.isConnected)return false;var s=getComputedStyle(e);return s.display!=='none'&&s.visibility!=='hidden'&&parseFloat(s.opacity)>0.03;}
function cands(){var out=[],H=innerHeight,W=innerWidth,b=document.body;if(!b)return out;var list=[].slice.call(b.children);[].forEach.call(b.children,function(c){[].push.apply(list,[].slice.call(c.children));});[].forEach.call(document.querySelectorAll('[role=dialog],[aria-modal=true]'),function(d){if(list.indexOf(d)<0)list.push(d);});
list.forEach(function(e){if(e===img||e.id==='kz-splash')return;var s=getComputedStyle(e);if(s.position!=='fixed'||s.display==='none'||s.visibility==='hidden')return;var z=zi(e);if(z<1)return;var r=e.getBoundingClientRect();if(r.width<W*0.85)return;if(!(r.bottom>=H-1||hits(r)))return;out.push({e:e,z:z,r:r});});return out;}
function before(a,b){if(a.z!==b.z)return a.z-b.z;return a.e.compareDocumentPosition(b.e)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1;}
function place(){var c=cands();c.forEach(function(x){if(hits(x.r)&&seen.indexOf(x.e)<0)seen.push(x.e);});var live=c.filter(function(x){return hits(x.r)||x.r.top<innerHeight;});var i=el();
if(live.length){live.sort(before);var lo=live[0];i.style.zIndex=String(lo.z);if(i.nextSibling!==lo.e||i.parentNode!==lo.e.parentNode)lo.e.parentNode.insertBefore(i,lo.e);return true;}
i.style.zIndex='59';if(!i.isConnected)(document.body||document.documentElement).appendChild(i);return false;}
function pos(x,y,w,h){rect={x:x,y:y,w:w,h:h};var i=el();i.style.left=x+'px';i.style.top=y+'px';i.style.width=w+'px';i.style.height=h+'px';}
function freeze(){if(frozen)return;var v=px('var(--tabh,0px)');document.documentElement.style.setProperty('--tabh',v+'px');frozen=true;}
function thaw(){if(!frozen)return;document.documentElement.style.removeProperty('--tabh');frozen=false;}
function raf(){return new Promise(function(r){requestAnimationFrame(function(){r();});});}
window.__kzBar={
prime:function(url){var i=el();if(i.getAttribute('src')!==url){i.src=url;try{i.decode().catch(function(){});}catch(e){}}if(!i.isConnected)(document.body||document.documentElement).appendChild(i);},
envBottom:function(){return px('env(safe-area-inset-bottom,0px)');},
open:function(x,y,w,h){var i=el();if(!i.getAttribute('src'))return Promise.resolve(false);state='open';seen=[];pos(x,y,w,h);freeze();place();i.style.display='block';tries=0;
(function again(){if(state!=='open'||tries++>12)return;requestAnimationFrame(function(){if(state==='open'){place();again();}});})();
var dec;try{dec=i.decode();}catch(e){dec=Promise.resolve();}
return Promise.race([dec.catch(function(){}),new Promise(function(r){setTimeout(r,120);})]).then(raf).then(function(){return state==='open'&&i.complete&&i.naturalWidth>0;});},
close:function(){if(state!=='open')return Promise.resolve(state==='closing');state='closing';var t0=Date.now();place();
return new Promise(function(res){(function chk(){if(state!=='closing')return res(false);var busy=seen.some(function(e){return shown(e)&&hits(e.getBoundingClientRect());});if(!busy||Date.now()-t0>500)return res(true);requestAnimationFrame(chk);})();});},
done:function(force){if(state!=='closing'&&!force)return false;state='idle';seen=[];if(img){img.style.display='none';}thaw();return true;}
};
})();
"""#
}

/// Dec 11 · the graphite glass circle behind the native back chevron (gradient, hairline border, soft shadow).
final class KZGlassCircle: UIView {
    override class var layerClass: AnyClass { CAGradientLayer.self }
    override init(frame: CGRect) {
        super.init(frame: frame)
        let g = layer as! CAGradientLayer
        g.colors = [UIColor(red: 50 / 255, green: 50 / 255, blue: 53 / 255, alpha: 1).cgColor,
                    UIColor(red: 35 / 255, green: 35 / 255, blue: 38 / 255, alpha: 1).cgColor,
                    UIColor(red: 29 / 255, green: 29 / 255, blue: 32 / 255, alpha: 1).cgColor]
        g.locations = [0, 0.55, 1]
        g.cornerRadius = 20
        g.borderWidth = 1
        g.borderColor = UIColor(white: 1, alpha: 0.13).cgColor
        g.shadowColor = UIColor.black.cgColor
        g.shadowOpacity = 0.45
        g.shadowRadius = 8
        g.shadowOffset = CGSize(width: 0, height: 2)
    }
    required init?(coder: NSCoder) { fatalError("not used") }
}

final class KaizenPage: UIViewController {
    let web: WKWebView
    init(web: WKWebView) { self.web = web; super.init(nibName: nil, bundle: nil) }
    required init?(coder: NSCoder) { fatalError("not used") }
    override func loadView() { let v = UIView(); v.backgroundColor = kzBackground; view = v }
    /// Dec 12 · the founder: going back from Achievements or Journal showed a black screen for a moment before Me drew again
    /// (iOS lets a covered page's picture go while it's hidden). A still picture of the page is kept when another page
    /// opens on top, shown again on the way back, and faded out once the page has drawn.
    private var still: UIView?
    override func viewWillDisappear(_ animated: Bool) {
        super.viewWillDisappear(animated)
        if let n = navigationController, n.viewControllers.contains(self), n.topViewController !== self {
            still?.removeFromSuperview()
            still = view.snapshotView(afterScreenUpdates: false)
        }
    }
    override func viewWillAppear(_ animated: Bool) {
        super.viewWillAppear(animated)
        guard let s = still, s.superview == nil else { return }
        s.frame = view.bounds
        s.isUserInteractionEnabled = false
        view.addSubview(s)
        if let g = backGlass { view.bringSubviewToFront(g) }
        if let b = backBtn { view.bringSubviewToFront(b) }
    }
    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        (tabBarController as? KaizenTabs)?.syncActive()
        guard let s = still, s.superview != nil else { return }
        still = nil
        var gone = false
        let fade = {
            if gone { return }; gone = true
            UIView.animate(withDuration: 0.15, animations: { s.alpha = 0 }, completion: { _ in s.removeFromSuperview() })
        }
        web.callAsyncJavaScript("await new Promise(function(r){requestAnimationFrame(function(){requestAnimationFrame(r)})}); return 1", arguments: [:], in: nil, in: .page) { _ in
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.05) { fade() }
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.0) { fade() }   // never stays up
    }
    var showsBack = false
    weak var backBtn: UIButton?
    weak var backGlass: UIView?   // Dec 11: hidden and shown together with backBtn
    // Oct 27: hidden while a sheet is open on this page (see KaizenTabs.overlay)
    override func viewDidLoad() {
        super.viewDidLoad()
        attach()
        if !showsBack { setContentScrollView(web.scrollView, for: .bottom) }   // Dec 12: the tab bar watches this page's scrolling (shrinks going down). Dec 14: only tab screens; a deeper page has no tab bar to watch it
        guard showsBack else { return }
        // Native back button (deeper pages): 44pt round, top left, like Hevy and Strava
        let b = UIButton(type: .system)
        b.translatesAutoresizingMaskIntoConstraints = false
        b.setImage(UIImage(systemName: "chevron.left", withConfiguration: UIImage.SymbolConfiguration(pointSize: 15, weight: .semibold)), for: .normal)
        b.tintColor = .label
        // Oct 26 (the founder): the grey circle is 34pt (was the full 44pt); the button itself stays a 44pt target.
        // Oct 27: the circle sits BEHIND the button, in the page view. Inside the button it covered the chevron (UIButton adds
        // its image view later, under subviews inserted earlier), so the back buttons showed an empty circle.
        // Oct 27 (the founder): no circle behind the back arrow any more; a soft shadow keeps the chevron readable over any page.
        // Dec 11: the glass circle is its own view BEHIND the button (added below), never a layer inside it.
        // Inside the button it covered the chevron on device (UIButton puts its image view under earlier layers).
        b.tintColor = .white
        b.layer.shadowColor = UIColor.black.cgColor
        b.layer.shadowOpacity = 0.45
        b.layer.shadowRadius = 8
        b.layer.shadowOffset = CGSize(width: 0, height: 2)
        b.accessibilityLabel = "Back"
        b.addAction(UIAction { [weak self] _ in   // Dec 3: no haptic here (haptics only on check-offs)
            self?.navigationController?.popViewController(animated: true)
        }, for: .touchUpInside)
        // Dec 11 · graphite glass circle (the founder's screenshot look), a sibling view under the button so the chevron is always on top
        let glass = KZGlassCircle()
        glass.translatesAutoresizingMaskIntoConstraints = false
        glass.isUserInteractionEnabled = false
        view.addSubview(glass)
        view.addSubview(b)
        backBtn = b
        backGlass = glass
        NSLayoutConstraint.activate([
            glass.widthAnchor.constraint(equalToConstant: 40), glass.heightAnchor.constraint(equalToConstant: 40),
            glass.centerXAnchor.constraint(equalTo: b.centerXAnchor), glass.centerYAnchor.constraint(equalTo: b.centerYAnchor),
        ])
        NSLayoutConstraint.activate([
            b.widthAnchor.constraint(equalToConstant: 44), b.heightAnchor.constraint(equalToConstant: 44),
            b.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 9),   // the 34pt circle starts 14pt from the edge
            b.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor, constant: 2),
        ])
    }
    /// Dec 4 · the founder: dashboard pages flashed black while they loaded. When a page needs more than a moment, a skeleton
    /// (the page's shape in dark cards, gently pulsing) covers it until it says it's drawn. Fast pages never show one.
    private var skeleton: UIView?
    func showSkeleton(centered: Bool = false) {   // Dec 22 · centered: pages whose heading sits in the top bar
        loadViewIfNeeded()
        guard skeleton == nil else { return }
        // Dec 14 c · the founder (the goal placeholder was cut off): a page that's about to slide in can still have its old,
        // off-screen size here, so the placeholder is laid out for the whole screen and stretches with it.
        let screen = view.window?.bounds ?? UIScreen.main.bounds
        let sk = UIView(frame: CGRect(origin: .zero, size: screen.size))
        sk.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        sk.backgroundColor = kzBackground
        sk.isUserInteractionEnabled = false
        let top = view.window?.safeAreaInsets.top ?? UIApplication.shared.connectedScenes.compactMap { ($0 as? UIWindowScene)?.keyWindow?.safeAreaInsets.top }.first ?? 59
        let w = screen.width, card = UIColor(white: 0.11, alpha: 1)
        func block(_ r: CGRect, _ radius: CGFloat, _ mask: UIView.AutoresizingMask = [.flexibleWidth]) { let b = UIView(frame: r); b.backgroundColor = card; b.layer.cornerRadius = radius; b.layer.cornerCurve = .continuous; b.autoresizingMask = mask; sk.addSubview(b) }
        if centered { block(CGRect(x: (w - 90) / 2, y: top + 16, width: 90, height: 16), 6, [.flexibleLeftMargin, .flexibleRightMargin]) }
        else { block(CGRect(x: 20, y: top + 56, width: 170, height: 30), 9, [.flexibleRightMargin]) }
        let up: CGFloat = centered ? 44 : 0
        block(CGRect(x: 16, y: top + 108 - up, width: w - 32, height: 120), 20)
        block(CGRect(x: 16, y: top + 244 - up, width: (w - 44) / 2, height: 96), 18, [.flexibleWidth, .flexibleRightMargin])
        block(CGRect(x: 28 + (w - 44) / 2, y: top + 244 - up, width: (w - 44) / 2, height: 96), 18, [.flexibleWidth, .flexibleLeftMargin])
        block(CGRect(x: 16, y: top + 356 - up, width: w - 32, height: 210), 20)
        let pulse = CABasicAnimation(keyPath: "opacity")
        pulse.fromValue = 1; pulse.toValue = 0.55; pulse.duration = 0.8; pulse.autoreverses = true; pulse.repeatCount = .infinity
        pulse.timingFunction = CAMediaTimingFunction(name: .easeInEaseOut)
        if !UIAccessibility.isReduceMotionEnabled { sk.subviews.forEach { $0.layer.add(pulse, forKey: "kzpulse") } }
        if let b = backGlass ?? backBtn { view.insertSubview(sk, belowSubview: b) } else { view.addSubview(sk) }
        skeleton = sk
        DispatchQueue.main.asyncAfter(deadline: .now() + 3) { [weak self] in self?.hideSkeleton() }   // never stuck
    }
    func hideSkeleton() {
        guard let sk = skeleton else { return }
        skeleton = nil
        UIView.animate(withDuration: 0.14, animations: { sk.alpha = 0 }, completion: { _ in sk.removeFromSuperview() })   // Dec 14: quicker fade
    }

    // Dec 11 · battery: when a page comes on screen or leaves it, the app tells every page whether it's the one in front
    override func viewDidDisappear(_ animated: Bool) { super.viewDidDisappear(animated); (tabBarController as? KaizenTabs)?.syncActive() }

    func attach() {
        loadViewIfNeeded()
        guard web.superview !== view else { return }
        web.removeFromSuperview()
        web.frame = view.bounds
        web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        view.insertSubview(web, at: 0)   // under the back button
    }
}

// MARK: - Live tabs + native screens (Oct 22, phases 1 and 2)
// Each of the 5 tabs (Today, Plan, Tree, Progress, Me) is its own live screen that loads once and stays built,
// so switching tabs is instant. Deeper pages (Manage goals, a goal, Journal, Settings rows) slide in with the
// real iOS push and the real edge swipe to go back. A new page is fully drawn before it slides in, so it never
// shows half-built. When you change something, every screen you can't see quietly reloads so it's fresh.
@MainActor
/// Dec 4 · the founder: "add a smoother transition from page to page". Tab switches used to snap; now the new tab fades in
/// with a small rise (0.22 s). Reduce Motion keeps just the fade.
final class KaizenTabFade: NSObject, UIViewControllerAnimatedTransitioning {
    // Dec 11 · the founder (Hevy: "switching tabs is instant, no black screen"): no fade at all. Every tab's screen stays painted in
    // the window behind the one you see (KaizenTabs.parkHidden), so the switch is a straight swap with nothing to redraw.
    func transitionDuration(using c: UIViewControllerContextTransitioning?) -> TimeInterval { 0 }
    func animateTransition(using c: UIViewControllerContextTransitioning) {
        guard let toVC = c.viewController(forKey: .to), let to = c.view(forKey: .to) else { c.completeTransition(true); return }
        to.frame = c.finalFrame(for: toVC)
        to.transform = .identity
        to.alpha = 1
        to.isUserInteractionEnabled = true
        c.containerView.addSubview(to)
        c.completeTransition(!c.transitionWasCancelled)
        // UIKit just took the old tab out of the window; park it back behind in the same moment, before WebKit notices
        KaizenTabs.current?.parkHidden()
    }
}

final class KaizenTabs: UITabBarController, UITabBarControllerDelegate, UIGestureRecognizerDelegate, UINavigationControllerDelegate {
    // Dec 3 · the founder: Progress moved into Me (Hevy-style), so 4 tabs. Progress (pages/calendar) still opens as a pushed page.
    // Dec 3 (later) · the founder: 3 tabs. "This week" and Goals moved to the top of Me; the Progress page still exists but has no tab.
    static let roots = ["", "pages/plan", "pages/me", "pages/feed"]
    // Dec 11 · the founder: a 4th tab, Feed, LEFT of Today. Tabs keep their old numbers in code (0 Today, 1 Plan, 2 Me, 3 Feed);
    // `order` is how they sit on the bar, left to right. Today stays the screen the app opens on.
    static let order = [3, 0, 1, 2]
    static var leftAt: Date?   // Dec 16: when the app last went to the background
    static func vis(_ logical: Int) -> Int { order.firstIndex(of: logical) ?? 0 }
    private var navs: [UINavigationController?] = Array(repeating: nil, count: KaizenTabs.roots.count)
    var current: Int { Self.order.indices.contains(selectedIndex) ? Self.order[selectedIndex] : 0 }   // the logical tab on screen
    static let items: [(String, String)] = [("Today", "checkmark.circle"), ("Plan", "list.bullet.clipboard"), ("Me", "person.crop.circle"), ("Feed", "person.2")]
    private var dirty = Set<ObjectIdentifier>()
    private var refreshTask: Task<Void, Never>?
    /// Dec 12 · the founder ("when I scroll around and click buttons it just glitches and stutters"): when you last touched or scrolled
    var lastBusy = Date.distantPast
    func busy() { lastBusy = Date() }
    /// waits until you've left the screen alone for a moment
    private func waitIdle(_ need: Double = 1.5) async -> Bool {
        while true {
            let quiet = Date().timeIntervalSince(lastBusy)
            if quiet >= need { return !Task.isCancelled }
            try? await Task.sleep(nanoseconds: UInt64((need - quiet) * 1_000_000_000) + 50_000_000)
            if Task.isCancelled { return false }
        }
    }
    private var pending: (page: KaizenPage, nav: UINavigationController)?
    private var notifyBridge: KaizenBridge?
    // Nov 6 (the founder: tabs went black, Progress flashed an old look): a tab only shows once its page has drawn.
    // Tapping a tab that isn't drawn yet waits on the current screen (at most ~1.2 s), then switches.
    private var drawn = Set<ObjectIdentifier>()
    private var waitingTab: Int?
    private var waitTask: Task<Void, Never>?

    // Dec 11: any tab change made in code (show(), openTonight, a wait finishing) re-parks the others and makes the new one touchable
    override var selectedIndex: Int { didSet { parkHidden(); markFront() } }
    override var selectedViewController: UIViewController? { didSet { parkHidden(); markFront() } }
    /// Dec 11 · the founder: daily pop-ups show on the tab in front. Tell the page that's now showing that it's in front.
    func markFront() {
        syncActive()
        visibleWeb?.kzRun("try{localStorage.setItem('kz_front',((location.pathname.split('/').pop()||'index').replace('.html','')||'index')+'|'+Date.now());window.dispatchEvent(new Event('kzfront'))}catch(e){};0")
    }

    static func rootURL(_ i: Int) -> URL { URL(string: "kaizen://app/" + roots[i])! }

    /// Which tab a Kaizen address belongs to, if it's one of the 5 tab screens.
    static func tab(for url: URL) -> Int? {
        guard url.scheme?.lowercased() == "kaizen" else { return nil }
        var path = url.path.trimmingCharacters(in: CharacterSet(charactersIn: "/"))
        if path == "index.html" { path = "" }
        return roots.firstIndex(of: path)
    }

    private static func samePage(_ a: URL?, _ b: URL) -> Bool {
        guard let a else { return false }
        return a.path == b.path && (a.query ?? "") == (b.query ?? "")
    }

    override func viewDidLoad() {
        overrideUserInterfaceStyle = .dark   // Dec 13: the whole app is dark, whatever the phone's setting (no light flashes)
        super.viewDidLoad()
        // Dec 12 b · the founder: Apple's own "minimize" folded the bar into one button. Not wanted: see setBar(small:) below.
        // Oct 27 (the founder): opening Kaizen must not stop your music. The app's sounds (the check-off chime) mix with whatever
        // is playing and follow the silent switch, like a game's effects, instead of taking over audio.
        try? AVAudioSession.sharedInstance().setCategory(.ambient, mode: .default, options: [.mixWithOthers])
        view.backgroundColor = kzBackground
        delegate = self
        // Oct 22 (pro pass): Apple's own tab bar. On iOS 26 it's the floating glass bar, the same one Hevy and Strava use.
        tabBar.tintColor = kzGold
        if #available(iOS 26.0, *) { tabBarMinimizeBehavior = .never }   // Dec 19 · the founder: one fixed size, never folds or shrinks
        tabBar.unselectedItemTintColor = UIColor(red: 142 / 255, green: 142 / 255, blue: 147 / 255, alpha: 1)
        if #unavailable(iOS 26.0) {
            let look = UITabBarAppearance()
            look.configureWithOpaqueBackground()
            look.backgroundColor = kzBackground
            tabBar.standardAppearance = look
            tabBar.scrollEdgeAppearance = look
        }
        let list = (0..<Self.roots.count).map { makeNav($0) }
        navs = list
        Self.current = self
        if Self.pendingTonight { Self.pendingTonight = false; DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) { [weak self] in self?.openTonight() } }
        if Self.pendingFeed { Self.pendingFeed = false; DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) { [weak self] in self?.show(3) } }
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.2) { KaizenSiri.deliver() }   // Dec 13 · Siri to-dos from while Kaizen was closed
        if let u = Self.pendingInvite { Self.pendingInvite = nil; DispatchQueue.main.asyncAfter(deadline: .now() + 1.0) { [weak self] in self?.openInvite(u) } }
        if let w = Self.pendingWidget { Self.pendingWidget = nil; DispatchQueue.main.asyncAfter(deadline: .now() + 1.0) { [weak self] in self?.openFromWidget(w) } }
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.5) { [weak self] in self?.widgetDeliver() }
        setViewControllers(Self.order.map { list[$0] }, animated: false)
        // Dec 15 · the founder: every time you open Kaizen it starts on Today, even if it was still open on another tab or a deeper page.
        // A widget, notification or link that opens something else still wins (those arrive right after this).
        // Not during the tour, which may be waiting on another tab.
        // Dec 15 · the founder: opening the app no longer jumps back to Today (backToToday is kept but unused)
        // NotificationCenter.default.addObserver(forName: UIApplication.willEnterForegroundNotification, object: nil, queue: .main) { [weak self] _ in
        // Task { @MainActor in self?.backToToday() }
        // }
        // Dec 16 · the founder: "when it opens it opens to the Today page every time you close out of the app". A fresh launch
        // already starts on Today. Now leaving the app for 5 minutes or more also counts as closing it: coming back starts on
        // Today. A quick switch away and back (under 5 minutes) keeps your place. Widgets, notifications and links still win.
        NotificationCenter.default.addObserver(forName: UIApplication.didEnterBackgroundNotification, object: nil, queue: .main) { _ in
            Task { @MainActor in Self.leftAt = Date() }
        }
        NotificationCenter.default.addObserver(forName: UIApplication.willEnterForegroundNotification, object: nil, queue: .main) { [weak self] _ in
            Task { @MainActor in
                guard let self, let t = Self.leftAt, Date().timeIntervalSince(t) >= 300 else { return }
                Self.leftAt = nil
                try? await Task.sleep(nanoseconds: 350_000_000)   // let a widget, notification or link choose first
                self.backToToday()
            }
        }
        // Dec 21: the text size changed while Kaizen was open, so every live page takes the new one at once
        NotificationCenter.default.addObserver(forName: UIContentSizeCategory.didChangeNotification, object: nil, queue: .main) { [weak self] _ in
            Task { @MainActor in self?.runEverywhere(KaizenTextSize.apply) }
        }
        selectedIndex = Self.vis(0)
        if let w = rootWeb(0) { load(w, Self.rootURL(0)) }
        // Build the other tabs in the background right after launch, one at a time, so the first tap on each is instant too
        Task { @MainActor [weak self] in
            try? await Task.sleep(nanoseconds: 1_200_000_000)
            for i in 1..<Self.roots.count {
                guard let self else { return }
                if let w = self.rootWeb(i) { self.load(w, Self.rootURL(i)) }
                self.prewarm(i)
                try? await Task.sleep(nanoseconds: 450_000_000)
            }
            // Oct 23: then build the deeper pages you open most, so they slide in instantly (no loading screen)
            try? await Task.sleep(nanoseconds: 600_000_000)
            for path in Self.warmPaths {
                guard let self else { return }
                self.buildWarm(path)
                try? await Task.sleep(nanoseconds: 450_000_000)
            }
        }
    }

    private func makeNav(_ i: Int) -> UINavigationController {
        let page = KaizenPage(web: makeWeb(tab: i, pushed: false))
        let n = UINavigationController(rootViewController: page)
        n.setNavigationBarHidden(true, animated: false)
        n.view.backgroundColor = kzBackground
        n.delegate = self
        n.interactivePopGestureRecognizer?.delegate = self
        let item = Self.items[i]
        n.tabBarItem = UITabBarItem(title: item.0, image: UIImage(systemName: item.1) ?? UIImage(systemName: "leaf"), tag: i)
        return n
    }

    /// A tab you haven't opened yet draws itself once just off screen, so the first time you tap it there's no blank frame.
    private func prewarm(_ i: Int) {
        guard let n = navs[i], n !== selectedViewController, n.view.superview == nil else { return }
        n.view.frame = view.bounds   // Dec 1: behind the visible tab, same insets as when it's shown
        view.insertSubview(n.view, at: 0)
        (n.viewControllers.first as? KaizenPage)?.attach()
        n.view.layoutIfNeeded()
        parkHidden()   // Dec 11: it stays there (it used to be taken out after 1.6 s, which is what made tabs repaint black)
    }

    // Nov 12 · the founder: "make the bottom glass bar a little smaller". Apple's glass bar has no size setting, so it's drawn at 88%,
    // pinned to the same bottom edge (taps scale with it). Reset before UIKit lays it out so its frame math stays normal.
    // (Nov 12 the bar was drawn at 88%; removed Dec 6, see viewDidLayoutSubviews)
    override func viewWillLayoutSubviews() {
        tabBar.transform = .identity
        super.viewWillLayoutSubviews()
    }
    override func viewDidLayoutSubviews() {
        for case let n? in navs where n !== selectedViewController && n.isViewLoaded && n.view.superview === view { n.view.frame = view.bounds }   // Dec 11: parked tabs
        super.viewDidLayoutSubviews()
        // Dec 6 · the founder's recordings: the 88% bar jumped (lower and bigger, then up) on tab switches and when going back.
        // UIKit resets the bar's transform at its own moments (tab switch, pop), so the scaled and unscaled bar alternated.
        // The bar now stays at Apple's standard size, which UIKit never moves on its own: no more jump.
        guard #available(iOS 26.0, *) else { return }
        if tabBar.transform != .identity { tabBar.transform = .identity }
        if let n = selectedViewController as? UINavigationController, n.viewControllers.count == 1, n.transitionCoordinator == nil,
           abs(tabBar.center.x - view.bounds.midX) > 0.5 { tabBar.center.x = view.bounds.midX }   // Dec 4: never left off-centre
    }

    func tabBarController(_ tabBarController: UITabBarController, shouldSelect viewController: UIViewController) -> Bool {
        // Dec 3 · the founder: no haptic when tapping the tab bar (Today, Plan, Growth, Progress, Me)
        // Tapping the tab you're on: back to its main screen (iOS does that), or scroll to the top if you're already there
        if viewController === selectedViewController, let n = viewController as? UINavigationController, n.viewControllers.count == 1 {
            // Dec 7 · the founder: tapping Me again while Settings (an in-page screen) is open brings you back to the main Me page
            (n.topViewController as? KaizenPage)?.web.evaluateJavaScript("if(!(window.KZtabReselect&&window.KZtabReselect()))window.scrollTo({top:0,behavior:'smooth'})", completionHandler: nil)
        }
        // Oct 27 (the founder): switching to another tab always opens it at the top (it used to keep where you'd scrolled to)
        if viewController !== selectedViewController, let n = viewController as? UINavigationController, let w = (n.topViewController as? KaizenPage)?.web {
            w.scrollView.setContentOffset(.zero, animated: false)
            w.evaluateJavaScript("window.scrollTo(0,0)", completionHandler: nil)
            // Nov 6 (the founder: "sometimes it doesn't let me" switch tabs): a tab that hasn't drawn yet gets a short head start
            // (at most 0.5 s from the FIRST tap, never reset by more taps), and tapping it again switches at once.
            // A tab whose data changed is no longer held back: it swaps to the fresh copy with a quick cross-fade.
            if let i = navs.firstIndex(where: { $0 === n }) {
                if w.url == nil && !w.isLoading, n.viewControllers.count == 1 { load(w, Self.rootURL(i)) }   // not started yet: start it now
                // Dec 12 · the founder ("sometimes it just doesn't work the first time, and the little glass goes back to the tab
                // you're on"): a tab that was out of date or still drawing used to refuse the tap and switch by itself 0.3 s later,
                // so the glass bounced back first. Every tap now switches at once. An out-of-date tab shows what it had and
                // turns into the fresh copy with a quick cross-fade as soon as that's drawn.
                // Dec 13 · the founder ("it jumps down, mostly the first open after an update"): a tab tapped before its page had
                // finished drawing showed the half-built page, then everything moved as the rest drew in. Until it's drawn,
                // a still placeholder covers it and fades out the moment the page is ready.
                if !drawn.contains(ObjectIdentifier(w)), n.viewControllers.count == 1, let pg = n.topViewController as? KaizenPage { pg.showSkeleton() }
                let stale = dirty.contains(ObjectIdentifier(w)) || buffers[i] != nil
                if stale && n.viewControllers.count == 1 && buffers[i] == nil { dirty.remove(ObjectIdentifier(w)); rebuild(i) }
            }
        }
        waitingTab = nil; waitTask?.cancel()
        return true
    }

    /// Dec 11 · the tabs you're not looking at stay inside the window, behind the visible one (fully covered by it, no touches). WebKit keeps them fully painted there, so switching to one shows it instantly instead of a black frame
    /// while it repaints (what UIKit does by default: it takes hidden tabs out of the window).
    func parkHidden() {
        guard isViewLoaded else { return }
        for case let n? in navs where n !== selectedViewController && n.isViewLoaded {
            let v = n.view!
            if v.superview !== view { view.insertSubview(v, at: 0) } else { view.sendSubviewToBack(v) }
            v.frame = view.bounds
            v.alpha = 1
            v.isUserInteractionEnabled = false
        }
        if let v = selectedViewController?.view { v.alpha = 1; v.isUserInteractionEnabled = true }
        // Dec 11 · the founder saw a faint Achievements page while switching tabs fast: the prebuilt pages (warmHost) sat ABOVE
        // the parked tabs. They always go to the very back, under everything.
        if warmHostMade { view.sendSubviewToBack(warmHost) }
    }

    private func finishWait(_ i: Int) {
        guard waitingTab == i else { return }
        waitingTab = nil; waitTask?.cancel()
        selectedIndex = Self.vis(i)
        parkHidden(); refreshIfStale(visibleWeb); settleOverlay()
    }

    func tabBarController(_ tabBarController: UITabBarController, animationControllerForTransitionFrom fromVC: UIViewController, to toVC: UIViewController) -> UIViewControllerAnimatedTransitioning? {
        KaizenTabFade()
    }

    func tabBarController(_ tabBarController: UITabBarController, didSelect viewController: UIViewController) {
        setBar(small: false, from: nil)
        parkHidden(); refreshIfStale(visibleWeb); settleOverlay()
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) { [weak self] in self?.primeVisibleBar() }   // after the selection animation
        warmTask?.cancel()
        warmTask = Task { @MainActor [weak self] in await self?.refreshWarmOnMe() }
    }

    private func makeWeb(tab: Int, pushed: Bool) -> WKWebView {
        let bridge = KaizenBridge()
        bridge.tabs = self
        bridge.tab = tab
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .default()          // your data lives in the app and survives updates (shared by every screen)
        config.allowsInlineMediaPlayback = true
        config.applicationNameForUserAgent = "Mobile/15E148 KaizenApp/1"
        config.setURLSchemeHandler(KaizenFiles(), forURLScheme: "kaizen")
        // Oct 22: hand the page its on-device backup first, so it can restore itself if the web storage was ever wiped
        if let boot = KaizenVault.bootScript() {
            config.userContentController.addUserScript(WKUserScript(source: boot, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        config.userContentController.addUserScript(
            WKUserScript(source: KaizenBridge.script, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        // Dec 13 · the founder ("the quick note microphone isn't working"): dictation goes through Apple's own speech recognizer
        // (KaizenDictate, on the phone when it can), not WebKit's. The page keeps using the usual SpeechRecognition calls.
        config.userContentController.addUserScript(
            WKUserScript(source: KaizenDictate.script, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        // Oct 27: the page's own audio is "ambient" too (WebKit's Audio Session API), so a chime never pauses music
        config.userContentController.addUserScript(
            WKUserScript(source: "try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch(e){}", injectionTime: .atDocumentStart, forMainFrameOnly: false))
        config.mediaTypesRequiringUserActionForPlayback = .all
        config.userContentController.add(bridge, name: "kaizen")
        // The tab bar is native now: hide the page's own one and leave room for Apple's (none on deeper pages)
        let room = pushed ? "env(safe-area-inset-bottom,0px)" : "calc(64px + env(safe-area-inset-bottom,0px))"
        let shell = "window.__kzSolid=1;(function(){var s=document.createElement('style');s.textContent='.kz-tabbar{display:none!important}html:root:not(#kz-none){--tabh:\(room)}';document.documentElement.appendChild(s);" + (pushed ? "document.documentElement.classList.add('kz-pushed');var b=document.createElement('style');b.textContent='html.kz-pushed .kz-h49 .kz-hbar{padding-left:64px!important}html.kz-pushed .kz-lg-back{visibility:hidden!important}';document.documentElement.appendChild(b);" : "") + "})();"
        config.userContentController.addUserScript(WKUserScript(source: shell, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        // Oct 23: the gold launch animation plays once, on Today at a cold launch. Every other screen skips it.
        if pushed || tab != 0 {
            let quiet = "try{sessionStorage.setItem('kz_splash','1')}catch(e){};(function(){var s=document.createElement('style');s.textContent='#kz-splash{display:none!important}';document.documentElement.appendChild(s);})();"
            config.userContentController.addUserScript(WKUserScript(source: quiet, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        #if DEBUG
        // Recording kit (promo videos): only in Debug builds. App Store (Release) builds never load it, and the
        // release web bundle doesn't even contain kz-demo.js.
        config.userContentController.addUserScript(WKUserScript(source: KaizenBridge.debugFlags, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        if let url = Bundle.main.url(forResource: "Web", withExtension: "bundle")?.appendingPathComponent("kz-demo.js"),
           let js = try? String(contentsOf: url, encoding: .utf8) {
            config.userContentController.addUserScript(WKUserScript(source: js, injectionTime: .atDocumentEnd, forMainFrameOnly: true))
        }
        #endif

        // Dec 21 · the founder (QA 8): the pages follow Settings > Display & Text Size, up to the largest standard size
        config.userContentController.addUserScript(WKUserScript(source: KaizenTextSize.script, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        if !pushed { config.userContentController.addUserScript(WKUserScript(source: KZWebView.barShim, injectionTime: .atDocumentStart, forMainFrameOnly: true)) }
        let web = KZWebView(frame: view.bounds, configuration: config)
        web.hasBar = !pushed
        web.isOpaque = false                      // Dec 15 · the founder: an opaque web view paints white until its page has drawn (the Journal flashed white in the tour). It shows its black background until then, and turns opaque once the page has drawn (case "painted").
        web.backgroundColor = kzBackground
        web.scrollView.backgroundColor = kzBackground
        web.underPageBackgroundColor = kzBackground
        web.overrideUserInterfaceStyle = .dark   // Dec 13 · the founder: a white flash while a page loaded; WebKit's empty page is dark now
        web.scrollView.contentInsetAdjustmentBehavior = .never   // the theme handles the notch itself
        web.scrollView.alwaysBounceHorizontal = false            // Dec 8: no sideways movement, only up and down
        web.scrollView.showsHorizontalScrollIndicator = false
        web.allowsBackForwardNavigationGestures = false          // going back is the native swipe now
        web.navigationDelegate = bridge
        web.uiDelegate = bridge
        bridge.web = web
        bridge.keepStillForKeyboard(web)   // Oct 22: tapping a text box only brings up the keyboard; nothing else moves
        KaizenNoKeyboardBar.apply(to: web)  // Oct 22: no ^ v ✓ bar above the keyboard (like Instagram and native apps)
        if notifyBridge == nil { notifyBridge = bridge; UNUserNotificationCenter.current().delegate = bridge }
        return web
    }

    private func load(_ web: WKWebView, _ url: URL) {
        drawn.remove(ObjectIdentifier(web))
        (web.navigationDelegate as? KaizenBridge)?.allowNext = true
        web.load(URLRequest(url: url))
    }

    private func nav(_ i: Int) -> UINavigationController { navs[i]! }

    private func rootWeb(_ i: Int) -> WKWebView? { (navs[i]?.viewControllers.first as? KaizenPage)?.web }

    static weak var current: KaizenTabs?
    static var pendingTonight = false   // tapped before the tabs existed (cold start)
    static var pendingInvite: String? = nil   // Dec 13 · an invite link opened before the tabs existed
    /// Dec 13 · the founder ("too hard to add people"): kaizengrow.app/add/?u=name (or kaizengrow://add?u=name, or a scanned code)
    /// opens Feed on that person's profile with Add friend. Only usernames (a-z 0-9 . _) get through.
    static func inviteUser(_ url: URL) -> String? {
        let host = url.host?.lowercased() ?? "", scheme = url.scheme?.lowercased() ?? ""
        guard (scheme == "https" && (host == "kaizengrow.app" || host == "www.kaizengrow.app") && url.path.hasPrefix("/add")) || (scheme == "kaizengrow" && host == "add") else { return nil }
        var u = URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems?.first(where: { $0.name == "u" })?.value ?? ""
        if u.isEmpty { let parts = url.path.split(separator: "/"); if parts.count >= 2 { u = String(parts[1]) } }
        u = u.lowercased()
        guard (3...20).contains(u.count), u.allSatisfy({ ("a"..."z").contains($0) || ("0"..."9").contains($0) || $0 == "." || $0 == "_" }) else { return nil }
        return u
    }
    static func handle(_ url: URL) {
        // Dec 14 b · a tap on a Home Screen or Lock Screen widget (kaizengrow://w/today, /todos, /note, /journal, /me, /k66)
        if url.scheme?.lowercased() == "kaizengrow", url.host?.lowercased() == "w" {
            let what = url.path.trimmingCharacters(in: CharacterSet(charactersIn: "/"))
            if let t = current { t.openFromWidget(what) } else { pendingWidget = what }
            return
        }
        guard let u = inviteUser(url) else { return }
        if let t = current { t.openInvite(u) } else { pendingInvite = u }
    }
    static var pendingWidget: String? = nil
    /// Dec 14 b: open the screen a widget points at. Most of it is a tap on Today (Quick note, Journal, the 66 habit).
    func openFromWidget(_ what: String, _ tries: Int = 0) {
        Self.lastNav = Date()   // Dec 15: tells backToToday something else already chose where to go
        if what == "me" { show(2); navs[2]?.popToRootViewController(animated: false); return }
        if tries == 0 { show(0); navs[0]?.popToRootViewController(animated: false) }
        let js: String
        switch what {
        case "note": js = "(function(){var b=document.querySelector('[data-nx=\"n\"]');if(b){b.click();return 1}return 0})()"
        // Dec 15 · the founder: the Tonight widget opens tonight's question, ready to type (Journal only if it can't)
        case "journal": js = "(function(){var K=window.KZ;if(K&&K.openTonight&&document.getElementById('kzt2')){K.openTonight();return 1}var b=document.querySelector('[data-nx=\"j\"]');if(b){b.click();return 1}return 0})()"
        // Dec 22 · the founder: the quote widget already shows the quote, so its card opens face up, ready to rate
        case "quote": js = "(function(){var K=window.KZ;if(!K||!K.openQuoteCard||!document.getElementById('kzt2'))return 0;if(!document.querySelector('.kz-qcard')){K.set('qflip',K.key(K.today()));K.openQuoteCard()}return 1})()"
        case "k66": js = "(function(){var a=document.querySelector('#kzt2 li.kzt-row[data-k^=\"k66:\"] .kzt-tx');if(a){a.click();return 1}return document.getElementById('kzt2')?1:0})()"
        case "goals": js = "(function(){var s=document.querySelector('#kzt2 [data-sec=\"goal\"]');if(s){s.scrollIntoView({block:'start'});return 1}return document.getElementById('kzt2')?1:0})()"
        case "habits": js = "(function(){var s=document.querySelector('.kze, #kzt2 [data-sec=\"hab\"]');if(s){s.scrollIntoView({block:'start'});return 1}return document.getElementById('kzt2')?1:0})()"
        case "todos": js = "(function(){var s=document.querySelector('#kzt2 [data-sec=\"todo\"]');if(s){s.scrollIntoView({block:'start'});return 1}return document.getElementById('kzt2')?1:0})()"
        default: return
        }
        guard let w = rootWeb(0) else { return }
        w.evaluateJavaScript(js) { [weak self] r, _ in
            if (r as? NSNumber)?.intValue != 1, tries < 25 {
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.4) { self?.openFromWidget(what, tries + 1) }
            }
        }
    }
    /// Dec 14 b · check-offs made on a widget while Kaizen was closed: Today does them now, exactly as if tapped.
    func widgetDeliver(_ tries: Int = 0) {
        guard let d = UserDefaults(suiteName: "group.co.kaizencode.kaizen"), let ops = d.string(forKey: "widgetOps"), ops.count > 2,
              let w = rootWeb(0) else { return }
        w.evaluateJavaScript("(window.__kzWG&&document.getElementById('kzt2'))?__kzWG.apply(\(ops)):-1") { [weak self] r, _ in
            if let n = (r as? NSNumber)?.intValue, n >= 0 {
                if d.string(forKey: "widgetOps") == ops { d.removeObject(forKey: "widgetOps") }
            } else if tries < 40 {
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) { self?.widgetDeliver(tries + 1) }
            }
        }
    }
    /// Dec 13 · Siri to-dos: hand them to Today (retries while Today loads on a cold start).
    func siriDeliver(_ list: [String], _ tries: Int = 0) {
        guard let w = rootWeb(0),
              let data = try? JSONSerialization.data(withJSONObject: list, options: []),
              let json = String(data: data, encoding: .utf8) else { return }
        w.evaluateJavaScript("(window.KZ&&KZ.siriTodos)?KZ.siriTodos(\(json)):-1") { [weak self] r, _ in
            if let n = (r as? NSNumber)?.intValue, n >= 0 { KaizenSiri.delivered(list) }
            else if tries < 40 { DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) { self?.siriDeliver(list, tries + 1) } }
        }
    }
    func openInvite(_ u: String, _ tries: Int = 0) {
        Self.lastNav = Date()   // Dec 15: tells backToToday something else already chose where to go
        if tries == 0 { show(3); navs[3]?.popToRootViewController(animated: false) }
        guard let w = rootWeb(3) else { return }
        w.evaluateJavaScript("(window.KZFR&&KZFR.openInvite&&KZFR.fd)?(KZFR.openInvite('\(u)'),1):0") { [weak self] r, _ in
            if (r as? NSNumber)?.intValue != 1, tries < 30 {
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) { self?.openInvite(u, tries + 1) }
            }
        }
    }
    static var pendingFeed = false      // Dec 12: a friend notification tapped before the tabs existed
    static var lastNav = Date.distantPast
    /// Dec 12: runs a line of script in every live page (the push address reaches whichever page is signed in to Friends)
    func runEverywhere(_ js: String) { allWebs().forEach { $0.evaluateJavaScript(js, completionHandler: nil) } }
    /// Dec 12 · the founder: after "Delete my data" every tab starts over (Today showed the old screen, dimmed by a tour that
    /// was still open, until the app was closed). Each tab goes back to its main screen and reloads; Today is shown.
    func afterWipe() {
        setBar(small: false, from: nil)
        for i in 0..<Self.roots.count {
            guard let n = navs[i] else { continue }
            n.popToRootViewController(animated: false)
            if let w = rootWeb(i) { w.evaluateJavaScript("try{sessionStorage.clear()}catch(e){}") { [weak self, weak w] _, _ in if let self, let w { self.load(w, Self.rootURL(i)) } } }
        }
        selectedIndex = Self.vis(0)
    }
    /// Dec 4: open How was today? + tonight's question on Today (from the evening reminder). Retries while the page loads (cold start).
    func openTonight(_ tries: Int = 0) {
        Self.lastNav = Date()   // Dec 15: tells backToToday something else already chose where to go
        if tries == 0 {
            selectedIndex = Self.vis(0)
            navs[0]?.popToRootViewController(animated: false)
        }
        guard let w = rootWeb(0) else { return }
        w.evaluateJavaScript("(window.KZ&&KZ.openTonight)?(KZ.openTonight(),1):0") { [weak self] r, _ in
            if (r as? NSNumber)?.intValue != 1, tries < 25 {
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.4) { self?.openTonight(tries + 1) }
            }
        }
    }
    private func webs(_ n: UINavigationController?) -> [WKWebView] { n?.viewControllers.compactMap { ($0 as? KaizenPage)?.web } ?? [] }
    /// Dec 12 b · the founder ("it's supposed to just get smaller when you scroll down", like Instagram): the whole bar, every tab
    /// still there, shrinks a little while you scroll down and grows back when you scroll up, tap anything, or switch tabs.
    private var barSmall = false
    func setBar(small: Bool, from web: WKWebView?, animated: Bool = true) {
        if small, let web, web !== visibleWeb { return }   // only the screen you're looking at
        // Dec 14 · a deeper page (goal, journal...) has no tab bar on screen: never shrink or grow it from there
        if let web, (web as? KZWebView)?.hasBar == false { return }
        if small { return }   // Dec 19 · the founder: the bar stays a fixed size; it only ever goes back to full size
        guard small != barSmall else { return }
        barSmall = small
        if !small, web == nil { visibleWeb?.evaluateJavaScript("window.__kzbsm=false", completionHandler: nil) }   // the page knows the bar is big again
        let s: CGFloat = 0.84, h = tabBar.bounds.height
        let t = small ? CGAffineTransform(translationX: 0, y: h * (1 - s) / 2).scaledBy(x: s, y: s) : .identity
        if !animated { tabBar.transform = t; return }
        UIView.animate(withDuration: 0.34, delay: 0, usingSpringWithDamping: 0.88, initialSpringVelocity: 0,
                       options: [.beginFromCurrentState, .allowUserInteraction]) { self.tabBar.transform = t }
    }
    var visibleWeb: WKWebView? { (navs[current]?.topViewController as? KaizenPage)?.web }

    /// Dec 15 · opening the app lands on Today, at the top of its stack
    func backToToday() {
        let t0 = Date()
        let go = { [weak self] in
            guard let self, Self.lastNav < t0 else { return }   // a widget, notification or link opened something just now
            if self.presentedViewController != nil { self.dismiss(animated: false) }
            for (i, n) in self.navs.enumerated() where i != 0 { n?.popToRootViewController(animated: false) }
            self.navs[0]?.popToRootViewController(animated: false)
            if self.selectedIndex != Self.vis(0) { self.show(0) }
        }
        guard let w = visibleWeb ?? rootWeb(0) else { go(); return }
        w.evaluateJavaScript("(function(){try{var s=localStorage.getItem('kz_tourstage');return s?JSON.parse(s):''}catch(e){return ''}})()") { r, _ in
            let st = (r as? String) ?? ""
            if !st.isEmpty && !st.hasPrefix("today") && st != "back" { return }   // the tour is waiting on another tab
            go()
        }
    }

    /// Show tab i. Instant: the screen is already built.
    /// Polish · refresh: false for the tour's moves. A tab that went out of date during the finger's glide (the tour's own demo
    /// resetting on Today) used to be rebuilt the moment it showed, and the fresh copy cross-faded in over the step you were
    /// reading. It now shows as it is and stays marked out of date, so it's refreshed off screen once you leave it.
    func show(_ i: Int, refresh: Bool = true) {
        Self.lastNav = Date()   // Dec 15: tells backToToday something else already chose where to go
        selectedIndex = Self.vis(i)
        if refresh { refreshIfStale(visibleWeb) }
    }

    /// Every Kaizen link goes through here. Returns true when the app handled it (the page shouldn't load it itself).
    func route(_ asked: URL, from web: WKWebView, tab t: Int) -> Bool {
        let url = Self.retired(asked)
        let n = nav(t)
        if Self.samePage(web.url, url) || web.url?.path == url.path { return false }   // same page, only the #part changes
        let extra = url.fragment != nil || url.query != nil
        let fromRoot = rootWeb(t) === web
        if let to = Self.tab(for: url) {
            if to == t {
                if fromRoot { return false }
                n.popToRootViewController(animated: true)
                if extra, let r = rootWeb(t) { load(r, url) }
                return true
            }
            let target = nav(to)
            if extra, let r = rootWeb(to) { load(r, url) }   // like /#journal or /pages/plan#tomorrow: open that thing on the tab
            target.popToRootViewController(animated: false)
            show(to)
            if !fromRoot { n.popToRootViewController(animated: false) }
            return true
        }
        // A deeper page. Already one screen back? Go back to it. Otherwise slide a new screen in.
        if let back = n.viewControllers.dropLast().last(where: { Self.samePage(($0 as? KaizenPage)?.web.url, url) }) {
            n.popToViewController(back, animated: true)
            return true
        }
        push(url, on: n, tab: t)
        return true
    }

    // Dec 11 · the founder: one progress page. The two Growth pages (pages/profile, pages/growth) were retired; any old link to them opens Progress.
    static func retired(_ url: URL) -> URL {
        guard ["/pages/profile", "/pages/growth"].contains(url.path), var c = URLComponents(url: url, resolvingAgainstBaseURL: false) else { return url }
        c.path = "/pages/calendar"; c.query = nil; c.fragment = nil
        return c.url ?? url
    }

    // MARK: Prebuilt deeper pages (Oct 23)
    // Nov 14 (the founder: Plan/Growth slow or blank): only the goal screen is kept prebuilt; the rest load on demand. Fewer live
    // pages means iOS stops killing them for memory, and a check-off no longer reloads ten pages behind your back.
    // Dec 3 · the founder: the Me dashboard tiles (Progress, Goals, Journal, Achievements) took "wayyy too long" to open: each one
    // built its page from scratch on tap and waited for it to draw. They're prebuilt now too, like the goal screen.
    static let warmPaths = ["pages/goal", "pages/my-goals", "pages/journal", "pages/calendar?only=ms"]   // Dec 11: Growth (pages/profile) retired, one less page kept in memory
    private var warm: [String: KaizenPage] = [:]
    private var switching = false   // a prebuilt goal screen is switching goals; ignore extra taps meanwhile
    private lazy var warmHost: UIView = {
        let v = UIView(frame: view.bounds)   // Dec 1: on screen (behind the tabs) so pages build with the real notch/home-bar insets; off screen they got none and jumped when swapped in
        v.isUserInteractionEnabled = false
        v.backgroundColor = kzBackground
        view.insertSubview(v, at: 0)
        warmHostMade = true
        return v
    }()
    private var warmHostMade = false

    /// Build one deeper page off screen (inside the window, so it's fully drawn) and keep it ready.
    private func buildWarm(_ path: String) {
        guard warm[path] == nil else { return }
        let web = makeWeb(tab: 0, pushed: true)
        let page = KaizenPage(web: web)
        page.hidesBottomBarWhenPushed = true
        page.showsBack = true
        warmHost.frame = view.bounds
        web.frame = warmHost.bounds
        warmHost.addSubview(web)
        warm[path] = page
        load(web, URL(string: "kaizen://app/" + path)!)
    }

    /// Dec 14 · the founder (screen recording: tapping a habit showed the placeholder for about 3 seconds): a goal screen you go back
    /// from is fully loaded, so it's kept as the spare instead of thrown away. The next habit, goal or quit you open switches
    /// in place with no page load.
    private var openGoalPages: [KaizenPage] = []
    private func recycleGoals() {
        let live = Set(navs.compactMap { $0 }.flatMap { $0.viewControllers }.map { ObjectIdentifier($0) })
        var keep: [KaizenPage] = []
        for p in openGoalPages {
            if live.contains(ObjectIdentifier(p)) { keep.append(p); continue }
            guard warm["pages/goal"] == nil, !p.web.isLoading else { continue }
            let w = p.web
            w.removeFromSuperview()
            warmHost.frame = view.bounds
            w.frame = warmHost.bounds
            warmHost.addSubview(w)
            let np = KaizenPage(web: w)
            np.hidesBottomBarWhenPushed = true
            np.showsBack = true
            warm["pages/goal"] = np
        }
        openGoalPages = keep
    }

    /// Dec 14 d · the founder ("make opening a habit, goal or quit from Today quicker"): when a finger lands on one on Today, the
    /// prebuilt goal screen starts switching to it right away, so it's usually ready by the time the tap finishes.
    func warmGoal(_ id: String) {
        guard !id.isEmpty, id.count < 80, let page = warm["pages/goal"], !page.web.isLoading else { return }
        page.web.evaluateJavaScript("window.__kzShowGoal ? (window.__kzShowGoal(\(KaizenBridge.jsString(id))), 1) : 0", completionHandler: nil)
    }

    private func refill(_ path: String) {
        Task { @MainActor [weak self] in
            try? await Task.sleep(nanoseconds: 1_200_000_000)
            self?.buildWarm(path)
        }
    }

    private func push(_ url: URL, on n: UINavigationController, tab t: Int) {
        Self.lastNav = Date()   // Dec 15: tells backToToday something else already chose where to go
        // Polish · the founder: in the tour the finger pressed the Journal tile and Journal never opened. A page asked for while another
        // screen is still sliding used to be dropped without a word. It now opens once the slide ends; a second tap on the page
        // that is already opening is still ignored (double taps never open a page twice).
        if pending == nil, !switching, let tc = n.transitionCoordinator {
            if Self.samePage((n.topViewController as? KaizenPage)?.web.url, url) { return }
            tc.animate(alongsideTransition: nil) { [weak self, weak n] _ in
                guard let self, let n, !Self.samePage((n.topViewController as? KaizenPage)?.web.url, url) else { return }
                self.push(url, on: n, tab: t)
            }
            return
        }
        guard pending == nil, !switching, n.transitionCoordinator == nil else { return }   // double taps never open a page twice
        let path0 = url.path.trimmingCharacters(in: CharacterSet(charactersIn: "/"))
        let key = path0 == "pages/goal" || url.query == nil ? path0 : path0 + "?" + (url.query ?? "")
        let goalID = path0 == "pages/goal" ? (URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems?.first(where: { $0.name == "id" })?.value) : nil
        let plain = url.fragment == nil && (url.query == nil || Self.warmPaths.contains(key))
        if (plain || goalID != nil), let page = warm.removeValue(forKey: key) {
            let w = page.web
            (w.navigationDelegate as? KaizenBridge)?.tab = t
            if goalID != nil { openGoalPages.append(page) }
            refill(key)
            let stale = dirty.remove(ObjectIdentifier(w)) != nil
            if stale && goalID == nil {
                // Dec 4: it used to slide in and reload in front of you (the black flash). Now it refreshes where it is and slides
                // in when drawn; if that takes more than a moment it slides in at once behind a skeleton.
                pending = (page, n)
                reloadQuietly(w)
                slideSoon(page, w)
                return
            }
            // Dec 10 · the founder: opening a goal took over a second. A goal screen that was out of date used to reload in full and
            // wait 0.9 s. It reads your data fresh when it switches goals, so it now switches in place like a fresh one.
            let slide = { [weak self] in
                guard self != nil, n.transitionCoordinator == nil else { return }
                page.attach()
                n.pushViewController(page, animated: true)
            }
            if let goalID {
                // the prebuilt goal screen just switches to this goal (no page load)
                switching = true
                // Dec 12 · the founder ("when I open a goal like Kaizen app, it took way too long, like 3 seconds"): right after launch,
                // or when you open goals back to back, the spare goal screen is often still loading. It used to start loading
                // all over again and then wait 0.9 s. Now it waits for the load already underway (usually a few tenths of a second).
                let call = "window.__kzShowGoal ? (window.__kzShowGoal(\(KaizenBridge.jsString(goalID))), 1) : 0"
                var tries = 0
                // Dec 12 c · the founder ("it still takes wayyy too long to open a goals page"): the screen used to wait until the goal
                // had switched and fully drawn before it started sliding in. Now it slides in the moment you tap, showing a
                // placeholder that fades out as soon as the goal is drawn.
                page.showSkeleton()
                slide()
                func attempt() {
                w.evaluateJavaScript(call) { [weak self] r, _ in
                    if (r as? Int) != 1, tries < 40, w.isLoading || tries == 0 || self?.drawn.contains(ObjectIdentifier(w)) == false {
                        tries += 1
                        DispatchQueue.main.asyncAfter(deadline: .now() + 0.06) { attempt() }
                        return
                    }
                    if (r as? Int) == 1 {
                        // Oct 25 w: wait until the switched goal has fully drawn (tree picture, add-ons), then slide in
                        // Dec 8 · the founder: tapping again while it waited opened it twice and glitched. Extra taps are ignored until it's in.
                        // Dec 14 c · the founder ("opening a goal takes too long"): this used to wait for the page to go fully still, which on a goal
                        // page (its tree and pulsing grid keep moving) ran out the 3.2 s limit. The goal is drawn as soon as it has switched,
                        // so the placeholder now goes two frames later.
                        w.callAsyncJavaScript("return await new Promise(function(r){requestAnimationFrame(function(){requestAnimationFrame(function(){setTimeout(function(){r(1)},30)})})})", arguments: [:], in: nil, in: .page) { [weak self] _ in page.hideSkeleton(); self?.switching = false }
                    } else if let self {   // older page without the hook: load it where it is (it's already on screen); drawing hides the placeholder
                        self.switching = false
                        self.load(w, url)
                    }
                }
                }
                attempt()
            } else {
                // Dec 11 · the founder: a page can choose where it opens (Achievements opens on your latest medal); others open at the top
                w.evaluateJavaScript("window.__kzOnShow ? window.__kzOnShow() : window.scrollTo(0,0)", completionHandler: nil)
                slide()
            }
            return
        }
        let web = makeWeb(tab: t, pushed: true)
        let page = KaizenPage(web: web)
        page.hidesBottomBarWhenPushed = true   // deeper pages get the whole screen, like Hevy and Strava
        page.showsBack = true
        // Build it inside the window, just past the right edge, so it's fully drawn before it slides in
        let host: UIView = n.topViewController?.view ?? view
        web.frame = host.bounds.offsetBy(dx: host.bounds.width + 40, dy: 0)
        host.addSubview(web)
        pending = (page, n)
        load(web, url)
        // Dec 12 c: a goal with no spare screen ready slides in at once too, over a placeholder
        if url.path.contains("pages/goal") { openGoalPages.append(page); page.showSkeleton(); finishPush(web); return }
        slideSoon(page, web)
    }

    /// Dec 4: give a page 0.15 s to draw (then it just slides in, no skeleton); slower than that, slide it in with a skeleton.
    private func slideSoon(_ page: KaizenPage, _ web: WKWebView) {
        Task { @MainActor [weak self, weak page, weak web] in
            // Dec 10 d · the founder: Journal flickered black. It slid in after 0.15 s while it was still reloading, then went blank
            // for a frame when the reload landed. It now slides in once it has drawn; the skeleton is only a last resort.
            // Dec 13 · the founder ("quicker to open"): 1.1 s felt slow. After 0.3 s it slides in behind the placeholder, which fades the
            // moment the page has drawn (no black frame: the placeholder covers it).
            try? await Task.sleep(nanoseconds: 300_000_000)
            guard let self, let page, let web, let p = self.pending, p.page === page else { return }
            page.showSkeleton(centered: true)
            self.finishPush(web)
        }
    }

    /// The page says its first frame is drawn.
    func pageReady(_ web: WKWebView?) {
        if let web {
            for n in navs { for vc in n?.viewControllers ?? [] { if let pg = vc as? KaizenPage, pg.web === web { pg.hideSkeleton() } } }
            drawn.insert(ObjectIdentifier(web))
            if let i = waitingTab, let n = navs[i], (n.topViewController as? KaizenPage)?.web === web { finishWait(i) }
        }
        // Oct 26: the screen you're looking at has finished drawing: the launch skeleton can fade out
        if let web, web === visibleWeb { firstPicture(web) }
        if let web, web === visibleWeb { DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) { [weak self] in self?.primeVisibleBar() } }
        if let web, bufferReady(web) { return }; finishPush(web)
    }

    /// Dec 22: on a slow start the page said "drawn" up to half a second before its picture was really on the screen, so the logo
    /// opened onto black. A tiny picture of the page settles it: the logo opens once that picture has something in it.
    private static var opened = false
    private func firstPicture(_ web: WKWebView, _ tries: Int = 0) {
        guard !Self.opened else { return }
        let c = WKSnapshotConfiguration(); c.snapshotWidth = 60; c.afterScreenUpdates = true
        web.takeSnapshot(with: c) { [weak self, weak web] im, _ in
            guard !Self.opened else { return }
            if tries >= 20 || Self.hasPicture(im) || self == nil || web == nil {
                Self.opened = true
                NotificationCenter.default.post(name: .kzFirstPaint, object: nil)
            } else { DispatchQueue.main.asyncAfter(deadline: .now() + 0.05) { if let web { self?.firstPicture(web, tries + 1) } } }
        }
    }
    private static func hasPicture(_ im: UIImage?) -> Bool {
        guard let cg = im?.cgImage else { return false }
        let w = 60, h = 120; var px = [UInt8](repeating: 0, count: w * h)
        guard let g = CGContext(data: &px, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w, space: CGColorSpaceCreateDeviceGray(), bitmapInfo: CGImageAlphaInfo.none.rawValue) else { return true }
        g.draw(cg, in: CGRect(x: 0, y: 0, width: w, height: h))
        return px.contains { $0 > 60 }
    }

    private func finishPush(_ web: WKWebView?) {
        guard let p = pending, let web, p.page.web === web else { return }
        pending = nil
        p.page.attach()
        p.nav.pushViewController(p.page, animated: true)
    }

    // Swipe from the left edge goes back, only when there's somewhere to go back to
    func gestureRecognizerShouldBegin(_ g: UIGestureRecognizer) -> Bool {
        guard let n = navs[current] else { return false }
        return n.viewControllers.count > 1 && n.transitionCoordinator == nil
    }

    func navigationController(_ n: UINavigationController, didShow vc: UIViewController, animated: Bool) {
        setBar(small: false, from: nil)
        if n === navs[current] { refreshIfStale((vc as? KaizenPage)?.web); settleOverlay(); if n.viewControllers.count == 1 { recenterBar() } }
        recycleGoals()
        syncActive()
    }
    /// Dec 4 · the founder: back from a dashboard page (Goals, Journal...) the bar sat shifted left until another tab was tapped.
    /// The bar slides back in while it's drawn at 88% (the scale transform), and UIKit lands its frame off-centre. Re-centre it.
    func recenterBar() {
        let fix = { [weak self] in
            guard let self, #available(iOS 26.0, *) else { return }
            let t = self.tabBar.transform
            self.tabBar.transform = .identity
            if abs(self.tabBar.center.x - self.view.bounds.midX) > 0.5 { self.tabBar.center.x = self.view.bounds.midX }
            self.tabBar.transform = t
            self.view.setNeedsLayout()
        }
        fix(); DispatchQueue.main.asyncAfter(deadline: .now() + 0.35) { fix() }
    }

    /// Something you did on the screen you're looking at changed your saved data: every other screen reloads quietly.
    /// Oct 23: a sheet or pop-up on the visible screen hides the tab bar while it's open (iOS sheets cover the tab bar too).
    // Oct 27 t11f: the open state is remembered per screen and applied idempotently. Before, a close that arrived while
    // another screen was on top was dropped, the tab bar stayed "disabled" and the next sheet couldn't hide it
    // (the founder saw the tab bar sitting over the Add to-do button).
    /// Dec 10 d · the founder: the tour dot sat below and to the right of Plan and Me. The tab buttons' frames aren't where iOS
    /// draws the items on the floating tab bar, so aim at each drawn icon and its label instead. Empty if they can't be found.
    private func tabVisualRects(in target: UIView) -> [CGRect] {
        view.layoutIfNeeded()
        var labels: [UILabel] = []
        var images: [UIImageView] = []
        func visible(_ v: UIView) -> Bool {
            var x: UIView? = v
            while let c = x {
                if c.isHidden || c.alpha < 0.01 { return false }
                if c === tabBar { break }
                x = c.superview
            }
            return v.bounds.width > 2 && v.bounds.height > 2
        }
        func walk(_ v: UIView) {
            if let l = v as? UILabel, let t = l.text, Self.items.contains(where: { $0.0 == t }), visible(l) { labels.append(l) }
            else if let im = v as? UIImageView, im.image != nil, im.bounds.width < 60, im.bounds.height < 60, visible(im) { images.append(im) }
            v.subviews.forEach(walk)
        }
        walk(tabBar)
        let imageRects = images.map { $0.convert($0.bounds, to: target) }
        var out: [CGRect] = []
        for item in Self.items {
            guard let lab = labels.first(where: { $0.text == item.0 }) else { return [] }
            let lr = lab.convert(lab.bounds, to: target)
            let near = imageRects.filter { abs($0.midX - lr.midX) < 30 && $0.maxY <= lr.minY + 8 && lr.minY - $0.maxY < 30 }
            if let ir = near.min(by: { abs($0.midX - lr.midX) < abs($1.midX - lr.midX) }) { out.append(ir.union(lr)) } else { out.append(lr) }
        }
        return out.count == Self.items.count ? out : []
    }

    /// Dec 10 · first-open tour: an orange dot presses tab i, like a finger, before the tour moves to that tab.
    func fingerTab(_ i: Int, from: CGPoint? = nil, done: (() -> Void)? = nil) {
        view.layoutIfNeeded()
        var found: [UIView] = []
        func walk(_ v: UIView) {
            let n = String(describing: type(of: v))
            if (n.contains("TabBarButton") || n.contains("TabButton")) && !v.isHidden && v.bounds.width > 10 { found.append(v); return }
            v.subviews.forEach(walk)
        }
        walk(tabBar)
        let count = Self.items.count
        guard i >= 0, i < count else { return }
        // Dec 11 · the founder: the finger hit Me for Plan and Feed for Me. tabVisualRects already lists tabs by the page's numbers
        // (it finds each tab by its label), so only the left-to-right fallbacks need converting to bar position.
        let v = Self.vis(i)
        var center: CGPoint
        let drawn = tabVisualRects(in: view)
        if drawn.count == count {
            center = CGPoint(x: drawn[i].midX, y: drawn[i].midY)
        } else if found.count == count {
            let rects = found.map { $0.convert($0.bounds, to: view) }.sorted { $0.minX < $1.minX }
            center = CGPoint(x: rects[v].midX, y: rects[v].midY)
        } else {
            let bar = tabBar.convert(tabBar.bounds, to: view)
            let w = bar.width / CGFloat(count)
            center = CGPoint(x: bar.minX + w * (CGFloat(v) + 0.5), y: bar.midY)
        }
        fingerAt(center, from: from, done: done)
    }

    /// The tour's orange finger: appears (at `from` if given), glides to `center`, pulses, presses, then `done`.
    func fingerAt(_ center: CGPoint, from: CGPoint? = nil, done: (() -> Void)? = nil) {
        let d: CGFloat = 34
        let start = from ?? center
        let dot = UIView(frame: CGRect(x: start.x - d / 2, y: start.y - d / 2, width: d, height: d))
        dot.isUserInteractionEnabled = false
        dot.backgroundColor = UIColor(red: 235 / 255, green: 192 / 255, blue: 85 / 255, alpha: 0.85)   // Dec 13: gold
        dot.layer.cornerRadius = d / 2
        dot.layer.borderWidth = 7
        dot.layer.borderColor = UIColor(red: 235 / 255, green: 192 / 255, blue: 85 / 255, alpha: 0.25).cgColor
        dot.layer.shadowColor = UIColor.black.cgColor
        dot.layer.shadowOpacity = 0.45
        dot.layer.shadowRadius = 7
        dot.layer.shadowOffset = CGSize(width: 0, height: 4)
        dot.alpha = 0
        dot.transform = CGAffineTransform(scaleX: 1.5, y: 1.5)
        view.addSubview(dot)
        // Dec 10 c · the founder: it pulses on the tab for about a second first, so you can see where the tour is going, then presses
        let glide: TimeInterval = from == nil ? 0 : 0.75   // Dec 10 f: from the card down to the tab first, then one pulse
        let pulse: TimeInterval = from == nil ? 0.9 : 0.45
        UIView.animate(withDuration: 0.25, delay: 0, options: [.curveEaseOut]) {
            dot.alpha = 1
            dot.transform = .identity
        } completion: { _ in
          UIView.animate(withDuration: glide, delay: 0, options: [.curveEaseInOut]) {
            dot.center = center
          } completion: { _ in
            UIView.animateKeyframes(withDuration: pulse, delay: 0, options: [.calculationModeCubic]) {
                if from == nil {
                    UIView.addKeyframe(withRelativeStartTime: 0, relativeDuration: 0.25) { dot.transform = CGAffineTransform(scaleX: 1.16, y: 1.16) }
                    UIView.addKeyframe(withRelativeStartTime: 0.25, relativeDuration: 0.25) { dot.transform = .identity }
                    UIView.addKeyframe(withRelativeStartTime: 0.5, relativeDuration: 0.25) { dot.transform = CGAffineTransform(scaleX: 1.16, y: 1.16) }
                    UIView.addKeyframe(withRelativeStartTime: 0.75, relativeDuration: 0.25) { dot.transform = .identity }
                } else {
                    UIView.addKeyframe(withRelativeStartTime: 0, relativeDuration: 0.5) { dot.transform = CGAffineTransform(scaleX: 1.16, y: 1.16) }
                    UIView.addKeyframe(withRelativeStartTime: 0.5, relativeDuration: 0.5) { dot.transform = .identity }
                }
            } completion: { _ in
                UIImpactFeedbackGenerator(style: .light).impactOccurred()
                UIView.animate(withDuration: 0.15, delay: 0, options: [.curveEaseInOut]) {
                    dot.transform = CGAffineTransform(scaleX: 0.84, y: 0.84)
                } completion: { _ in
                    done?()
                    UIView.animate(withDuration: 0.3, delay: 0.15, options: [.curveEaseIn]) {
                        dot.alpha = 0
                        dot.transform = CGAffineTransform(scaleX: 1.4, y: 1.4)
                    } completion: { _ in dot.removeFromSuperview() }
                }
            }
          }
        }
    }

    /// Dec 11 · the founder: from Journal (a page opened on top of Me) you can't reach Feed without going back first. The finger presses
    /// the back arrow, Journal closes, then it presses the Feed tab and the Feed shows its tour card.
    func tourBackThenTab(_ i: Int, from: CGPoint?, stage: String? = nil) {
        if stage != nil { tourPrepare(i) }
        var startAt: CGPoint? = nil   // Dec 15 · the founder: after Back, the finger glides from Back down to the tab (it used to reappear at the tab)
        var tourDim: UIView? = nil
        let goTab = { [weak self] in
            guard let self else { return }
            self.fingerTab(i, from: startAt) { [weak self] in
                // Polish · the tab is handed its step first (it dims and places its card off screen), then shows
                if let self, let stage { self.whenTabReady(i) { [weak self] in self?.tourArrive(i, stage) { [weak self] in self?.show(i, refresh: false) } } } else { self?.show(i) }
                if let d = tourDim { DispatchQueue.main.asyncAfter(deadline: .now() + 0.3) { UIView.animate(withDuration: 0.3, animations: { d.alpha = 0 }, completion: { _ in d.removeFromSuperview() }) } }
            }
            // Dec 15 · the founder: a page the tour opened in another tab (Journal ended up on To-dos) is closed, so every tab starts on its own page
            for (k, nav) in self.navs.enumerated() where k != i { nav?.popToRootViewController(animated: false) }
        }
        guard let n = selectedViewController as? UINavigationController, n.viewControllers.count > 1,
              let b = (n.topViewController as? KaizenPage)?.backBtn, b.window != nil, !b.isHidden else { goTab(); return }
        let c = b.convert(CGPoint(x: b.bounds.midX, y: b.bounds.midY), to: view)
        startAt = c
        fingerAt(c, from: from) { [weak self] in
            // Dec 15 · the founder: Me showed bright while the finger crossed it on the way to Feed. A dim like the tour's covers the
            // page (not the tab bar) from Back until Feed's own tour card is up, then fades.
            if let self {
                let dim = UIView(frame: self.view.bounds); dim.backgroundColor = UIColor(white: 0, alpha: 0.66); dim.isUserInteractionEnabled = false
                dim.autoresizingMask = [.flexibleWidth, .flexibleHeight]
                dim.alpha = 0; self.view.insertSubview(dim, belowSubview: self.tabBar); tourDim = dim
                UIView.animate(withDuration: 0.35) { dim.alpha = 1 }   // fades in while the dim Journal slides away, so the dark stays even
                DispatchQueue.main.asyncAfter(deadline: .now() + 4) { if dim.superview != nil { UIView.animate(withDuration: 0.3, animations: { dim.alpha = 0 }, completion: { _ in dim.removeFromSuperview() }) } }
            }
            n.popViewController(animated: true)
            // Polish · the finger goes on to the tab when Journal has finished sliding away (it waited a fixed 0.5 s)
            if let tc = n.transitionCoordinator { tc.animate(alongsideTransition: nil) { _ in goTab() } } else { goTab() }
        }
    }

    /// Polish · the founder: "When I press Next, sometimes it works, sometimes it doesn't." The tour's move to another tab has one
    /// owner now: the app. The finger presses the tab (or, for Back, no finger), the tab's page is handed its step, then the
    /// tab shows. The page used to wait a fixed 1.45 to 1.65 s for the finger and switch tabs itself, and the other tab only
    /// learned its step when it next read storage, which a resting tab might do late or read before the new step arrived.
    /// `open`: a page to open on that tab once it shows (Back on Your Feed goes to Me and opens Journal, where step 11 is)
    func tourMove(_ i: Int, stage: String, from: CGPoint?, finger: Bool, open: String? = nil) {
        guard i >= 0, i < Self.roots.count else { return }
        tourPrepare(i)
        let go = { [weak self] in
            guard let self else { return }
            let was = self.current
            if i == was, let n = self.navs[i], n.viewControllers.count > 1 {   // Back to a step on the screen under this one (Journal > Me)
                n.popToRootViewController(animated: true)
                let arrive = { [weak self] in self?.tourArrive(i, stage, then: nil) }
                if let tc = n.transitionCoordinator { tc.animate(alongsideTransition: nil) { _ in arrive() } } else { arrive() }
                return
            }
            self.navs[i]?.popToRootViewController(animated: false)
            self.whenTabReady(i) { [weak self] in
                self?.tourArrive(i, stage) { [weak self] in
                    guard let self else { return }
                    self.show(i, refresh: false)
                    if was != i { self.navs[was]?.popToRootViewController(animated: false) }   // a page the tour opened on the tab it left is closed
                    if let open, let base = self.rootWeb(i)?.url, let u = URL(string: open, relativeTo: base)?.absoluteURL, let n = self.navs[i] {
                        self.push(u, on: n, tab: i)
                    }
                }
            }
        }
        if finger { fingerTab(i, from: from) { go() } } else { go() }
    }

    /// Polish · the tour was skipped or finished on one screen: every other live page drops its tour dim now, while it's hidden,
    /// instead of fading it out in front of you the next time you open it.
    func tourEnded(except: WKWebView?) {
        for w in allWebs() + buffers.values.map({ $0.web }) where w !== except {
            w.evaluateJavaScript("window.KZtourEnd&&KZtourEnd()", completionHandler: nil)
        }
    }
    /// Polish · the cause of "Next sometimes does nothing" (Simulator traces, build 101): the tour's own demo check-offs mark the
    /// other tabs out of date, so each time the tour switched to To-dos or Me the app rebuilt that tab with a full page load and
    /// cross-faded the fresh copy in while you watched. The step drew twice, and a Next pressed on the old copy was lost.
    /// Now an out-of-date tab the tour is heading to is rebuilt the moment the move starts, off screen, during the finger's
    /// glide, and the switch lands on the fresh copy.
    func tourPrepare(_ i: Int) {
        guard let w = rootWeb(i), dirty.contains(ObjectIdentifier(w)), navs[i]?.viewControllers.count == 1, w !== visibleWeb else { return }
        dirty.remove(ObjectIdentifier(w))
        rebuild(i)
    }
    /// Runs `then` once tab i has no fresh copy still being built (it was started when the finger set off, 1.6 s earlier).
    /// After 0.3 s more, a copy still loading is dropped (the tab stays
    /// marked out of date and is refreshed once you leave it), so it can never land over the step you're reading.
    func whenTabReady(_ i: Int, tries: Int = 0, _ then: @escaping () -> Void) {
        if buffers[i] != nil, tries >= 5, let page = buffers.removeValue(forKey: i) {
            rebuffer.remove(i); retire(page.web, for: nil)
            if let w = rootWeb(i) { dirty.insert(ObjectIdentifier(w)) }
        }
        if buffers[i] == nil || tries >= 5 { then(); return }
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.06) { [weak self] in
            guard let self else { then(); return }
            self.whenTabReady(i, tries: tries + 1, then)
        }
    }

    /// Polish · hands tab i's page its tour step, then runs `then` (the switch). The page dims and places its card while still
    /// off screen, so the switch lands on a ready, dim screen. A page still loading is asked again; the switch never waits
    /// more than a quarter second for the answer.
    func tourArrive(_ i: Int, _ stage: String, then: (() -> Void)?) {
        var ran = false
        let once = { if !ran { ran = true; then?() } }
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.25) { once() }
        let js = "window.KZtourArrive?KZtourArrive(\(KaizenBridge.jsString(stage))):0"
        func ask(_ tries: Int) {
            guard let w = rootWeb(i) else { once(); return }
            w.evaluateJavaScript(js) { r, _ in
                if (r as? Int) == 1 { once(); return }
                once()
                guard tries < 30 else { return }
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.1) { ask(tries + 1) }
            }
        }
        ask(0)
    }

    /// Dec 9 · first-open tour: the page asks where Today, Plan and Me sit on Apple's tab bar, so its tour card can point at them.
    func sendTabFrames(to web: WKWebView) {
        view.layoutIfNeeded()
        var found: [UIView] = []
        func walk(_ v: UIView) {
            let n = String(describing: type(of: v))
            if (n.contains("TabBarButton") || n.contains("TabButton")) && !v.isHidden && v.bounds.width > 10 { found.append(v); return }
            v.subviews.forEach(walk)
        }
        walk(tabBar)
        let count = Self.items.count
        var rects: [CGRect] = []
        let drawn = tabVisualRects(in: web)   // already by the page's numbers (found by label)
        if drawn.count == count {
            rects = drawn
        } else {
            var bar: [CGRect]
            if found.count == count { bar = found.map { $0.convert($0.bounds, to: web) }.sorted { $0.minX < $1.minX } }
            else { let b = tabBar.convert(tabBar.bounds, to: web), w = b.width / CGFloat(count); bar = (0..<count).map { CGRect(x: b.minX + w * CGFloat($0), y: b.minY, width: w, height: min(b.height, 64)) } }
            rects = (0..<count).map { bar[Self.vis($0)] }   // left-to-right, so convert: 0 Today, 1 Plan, 2 Me, 3 Feed
        }
        let list = rects.map { String(format: "{x:%.1f,y:%.1f,w:%.1f,h:%.1f}", $0.minX, $0.minY, $0.width, $0.height) }.joined(separator: ",")
        web.evaluateJavaScript("window.KZtabFrames=[\(list)];window.dispatchEvent(new Event('kztabframes'))", completionHandler: nil)
    }

    private weak var overlayWeb: WKWebView?
    /// Dec 19 · the founder: Settings on Me is a page that slides in over Me, so the tab bar steps aside for it like any page.
    /// While it's open, the pop-ups inside it (name, reminders) closing must not bring the bar back.
    private weak var barHeldWeb: WKWebView?
    func barHold(_ on: Bool, from web: WKWebView?) {
        guard let web else { return }
        if on { guard web === visibleWeb else { return }; barHeldWeb = web; overlayWeb = web; applyOverlay(true, web: web) }
        else if barHeldWeb === web { barHeldWeb = nil; overlay(open: false, from: web) }
    }
    func overlay(open: Bool, from web: WKWebView?) {
        guard let web else { return }
        if !open, let h = barHeldWeb, h === web { return }   // Settings is still open over this page
        if open { guard web === visibleWeb else { return }; overlayWeb = web }
        else { guard web === overlayWeb || web === visibleWeb || overlayWeb == nil else { return }; overlayWeb = nil }
        applyOverlay(open, web: web)
    }
    /// Shows the tab bar again if the screen that hid it isn't the one on screen any more.
    func settleOverlay() {
        if let o = overlayWeb, o === visibleWeb { return }
        if let h = barHeldWeb, h !== visibleWeb { barHeldWeb = nil }
        overlayWeb = nil
        if let kw = barWeb {   // the screen holding the bar picture isn't on screen any more: real bar back now
            tabBar.isUserInteractionEnabled = true
            restoreBar(kw)
            kw.evaluateJavaScript("window.__kzBar&&window.__kzBar.done(true)", completionHandler: nil)
            return
        }
        if !tabBar.isUserInteractionEnabled || tabBar.alpha < 1 || tabBar.isHidden { applyOverlay(false, web: visibleWeb) }
    }
    private func applyOverlay(_ open: Bool, web: WKWebView?) {
        if open { setBar(small: false, from: nil, animated: false) }   // Dec 12 b: sheets draw the full-size bar
        // Dec 4: the bar no longer toggles isUserInteractionEnabled (alpha 0 already blocks taps). Cutting it mid-touch could
        // leave iOS 26's glass bar stuck part-way through its drag, shifted to the left until another tab was tapped (the founder).
        if !tabBar.isUserInteractionEnabled { tabBar.isUserInteractionEnabled = true }
        // Oct 27: the native back arrow sat on top of sheets (over "Edit goal"); it steps aside with the tab bar
        let pg = navs[current]?.viewControllers.compactMap { $0 as? KaizenPage }.first { $0.web === web }
        let back = pg?.backBtn, backGlass = pg?.backGlass
        back?.isUserInteractionEnabled = !open
        UIView.animate(withDuration: open ? 0.08 : 0.22, delay: 0, options: [.beginFromCurrentState, .allowUserInteraction]) { back?.alpha = open ? 0 : 1; backGlass?.alpha = open ? 0 : 1 }
        if open {
            // Dec 3: on a tab's main screen the sheet covers a picture of the bar (see KZWebView); elsewhere the bar isn't showing anyway
            // Dec 6 · the founder: the picture of the bar behind pop-ups showed only "Me" (iOS 26's glass bar doesn't draw its other
            // tabs into a snapshot). Pop-ups now simply fade the real bar out and back, like iOS sheets do.
            if KaizenTabs.barPicture, let kw = web as? KZWebView, kw.hasBar, barShowing(), let url = barShot() {
                barWeb = kw
                let r = tabBar.convert(tabBar.bounds, to: kw)
                primeBar(kw, url)
                kw.callAsyncJavaScript("return await (window.__kzBar ? window.__kzBar.open(x, y, w, h) : false);",
                                       arguments: ["x": Double(r.minX), "y": Double(r.minY), "w": Double(r.width), "h": Double(r.height)],
                                       in: nil, in: .page) { [weak self, weak kw] res in
                    guard let self, let kw, self.overlayWeb === kw else { return }
                    if case .success(let v) = res, (v as? Bool) == true || (v as? NSNumber)?.boolValue == true {
                        self.tabBar.alpha = 0          // the picture is on screen in the same spot: no fade, no flicker
                        self.tabBar.isHidden = true    // Dec 14 b · the founder: iOS still drew the faded glass bar into screenshots, over sheets
                        kw.deviceBottom = true
                        #if DEBUG
                        DispatchQueue.main.asyncAfter(deadline: .now() + 0.4) { [weak kw] in
                            kw?.evaluateJavaScript("window.__kzBar ? window.__kzBar.envBottom() : -1") { v, _ in print("KZBAR open ok, page bottom safe area now:", v ?? "nil", "web:", kw?.safeAreaInsets.bottom ?? -1) }
                        }
                        #endif
                    } else {
                        self.barWeb = nil
                        UIView.animate(withDuration: 0.08, animations: { self.tabBar.alpha = 0 }, completion: { _ in if self.overlayWeb != nil, self.tabBar.alpha < 0.01 { self.tabBar.isHidden = true } })
                    }
                }
            } else if !(barWeb != nil && barWeb === web) {
                UIView.animate(withDuration: 0.08, delay: 0, options: [.beginFromCurrentState, .allowUserInteraction, .curveEaseOut], animations: { self.tabBar.alpha = 0 }, completion: { _ in if self.overlayWeb != nil, self.tabBar.alpha < 0.01 { self.tabBar.isHidden = true } })
            }
        } else if let kw = barWeb {
            // wait until the sheet has slid away (the page says when), then swap the real bar back in under the identical picture
            kw.callAsyncJavaScript("return await (window.__kzBar ? window.__kzBar.close() : true);", arguments: [:], in: nil, in: .page) { [weak self, weak kw] _ in
                guard let self else { return }
                if let kw, self.overlayWeb === kw { return }   // another sheet opened meanwhile: keep the picture up
                self.restoreBar(kw)
            }
        } else {
            tabBar.isHidden = false
            UIView.animate(withDuration: 0.22, delay: 0, options: [.beginFromCurrentState, .allowUserInteraction]) { self.tabBar.alpha = 1 }
            settleBarLayout()
        }
    }
    /// Dec 4: puts the bar back where it belongs after a sheet (the founder saw it stuck a little to the left until he tapped a tab).
    private func settleBarLayout() {
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.3) { [weak self] in
            guard let self, self.tabBar.alpha > 0.98 else { return }
            self.tabBar.setNeedsLayout(); self.tabBar.layoutIfNeeded()
        }
    }
    private weak var barWeb: KZWebView?
    private func restoreBar(_ kw: KZWebView?) {
        if barWeb === kw { barWeb = nil }
        kw?.deviceBottom = false
        tabBar.isHidden = false
        tabBar.alpha = 1
        settleBarLayout()
        // the page keeps the tab-bar room it had until its safe area is back, then lets go of the picture
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.25) { [weak kw] in
            kw?.evaluateJavaScript("window.__kzBar&&window.__kzBar.done()", completionHandler: nil)
        }
    }
    private func barShowing() -> Bool {
        tabBar.window != nil && !tabBar.isHidden && tabBar.alpha > 0.98 && tabBar.frame.minY < view.bounds.height - 1
    }
    private var shotKey = "", shotURL = ""
    private var primedKey: [ObjectIdentifier: String] = [:]
    /// A picture of the tab bar as it looks right now (cached until the selected tab or its size changes).
    static let barPicture = false
    private func barShot() -> String? {
        guard barShowing() else { return shotURL.isEmpty ? nil : shotURL }
        let key = "\(selectedIndex)|\(tabBar.bounds.size)|\(Date().timeIntervalSince1970)"
        // Dec 6 · the founder saw only "Me" in the bar behind a pop-up: a picture cached while the bar was mid-animation
        // (icons fading) kept being reused. Always take a fresh one.
        let fmt = UIGraphicsImageRendererFormat()
        fmt.opaque = false
        fmt.scale = view.window?.screen.scale ?? 3
        let img = UIGraphicsImageRenderer(bounds: tabBar.bounds, format: fmt).image { _ in
            _ = tabBar.drawHierarchy(in: tabBar.bounds, afterScreenUpdates: false)
        }
        guard let data = img.pngData() else { return nil }
        shotKey = key
        shotURL = "data:image/png;base64," + data.base64EncodedString()
        return shotURL
    }
    private func primeBar(_ kw: KZWebView, _ url: String) {
        let id = ObjectIdentifier(kw)
        guard primedKey[id] != shotKey else { return }
        primedKey[id] = shotKey
        kw.callAsyncJavaScript("if (window.__kzBar) window.__kzBar.prime(u);", arguments: ["u": url], in: nil, in: .page, completionHandler: nil)
    }
    /// Hands the visible tab screen the bar picture ahead of time, so it's ready the moment a sheet opens.
    func primeVisibleBar() {
        guard let kw = visibleWeb as? KZWebView, kw.hasBar, overlayWeb == nil, barWeb == nil, let url = barShot() else { return }
        primeBar(kw, url)
    }

    func changed(from web: WKWebView?) {
        guard let web, web === visibleWeb else { return }   // hidden screens saving on load never trigger this (no reload loops)
        for w in allWebs() where w !== web { dirty.insert(ObjectIdentifier(w)) }
        refreshHidden()
    }

    /// Refreshes the out-of-date tabs you aren't looking at, off screen, one at a time once you've stopped touching.
    /// Polish · also run when the first-open tour ends: every tab is out of date by then, and each one used to rebuild and
    /// cross-fade in front of you the first time you opened it after the tour.
    func refreshHidden() {
        refreshTask?.cancel()
        refreshTask = Task { @MainActor [weak self] in
            // Oct 27 t11: wait until the check-off animation and haptics have fully finished (and any quick
            // follow-up taps), so rebuilding hidden screens never competes with the one you're using
            try? await Task.sleep(nanoseconds: 900_000_000)   // Dec 11: 0.9 s so a fresh copy is usually ready before you switch (Dec 1: was 2 s); rebuilding hidden tabs while you're still tapping made the app feel slow
            guard let self, !Task.isCancelled else { return }
            // Polish · on Me, the pages that open from it (Journal, Achievements, My goals) refresh first: they're where you go
            // next. They used to wait until every other tab had been rebuilt, each after a 1.5 s pause, so a tap on Journal
            // a few seconds after a change on Me (the tour's step 10 to 11 too) opened on grey placeholders for 2 to 3 s.
            if self.current == 2 { await self.refreshWarmOnMe(); if Task.isCancelled { return } }
            // Nov 14: only the 5 tab screens are refreshed ahead of time (a prebuilt deeper page refreshes when it's opened),
            // spaced out so the screen you're using never stutters
            // Polish · the screen you're on is checked again before each rebuild. It was decided once, before the waits below,
            // so a tab you had switched to meanwhile was rebuilt and its fresh copy cross-faded in while you looked at it (in the
            // tour, To-dos drew its step twice and the Next you pressed went to the copy being replaced).
            for w in (0..<Self.roots.count).compactMap({ self.rootWeb($0) }) where w !== self.visibleWeb && self.dirty.contains(ObjectIdentifier(w)) {
                // Dec 12: rebuilding a tab is a full page load. It used to start 0.9 s after a tap even while you were
                // scrolling, which made the screen you're on stutter. Now it waits until you've stopped for 1.5 s.
                guard await self.waitIdle(), w !== self.visibleWeb, (0..<Self.roots.count).contains(where: { self.rootWeb($0) === w }), self.dirty.remove(ObjectIdentifier(w)) != nil else { if Task.isCancelled { return }; continue }
                self.reloadQuietly(w)
                try? await Task.sleep(nanoseconds: 450_000_000)   // one screen at a time, so the one you're on stays smooth
                if Task.isCancelled { return }
            }
            // Dec 11 · battery: the prebuilt pages (Journal, Achievements, Goals, Profile) no longer reload after every
            // check-off. They stay marked out of date and refresh when you open one (push() shows it once it's drawn).
            // That was 4 full page loads in the background for each tap.
            await self.refreshWarmOnMe()
        }
    }

    /// Dec 12 · the founder: Achievements opened on a placeholder for over a second, because its prebuilt copy was out of date
    /// and reloaded when tapped. While you're on Me (where Journal, Achievements and My goals open from) and have stopped
    /// touching for a moment, the out-of-date ones refresh off screen, so they're ready when you tap.
    private var warmTask: Task<Void, Never>?
    /// Dec 13 · the founder ("make Journal on the Me tab and the Today page, Achievements and Quick note quicker to open"):
    /// Journal opens from Today too, so it now refreshes off screen on any tab (it's light). Achievements and My goals
    /// still refresh only while you're on Me, where they open from.
    private func warmKeysHere() -> [String] {
        current == 2 ? Self.warmPaths.filter { $0 != "pages/goal" } : ["pages/journal"]
    }
    private func refreshWarmOnMe() async {
        let keys = warmKeysHere()
        for key in keys {
            guard keys.contains(key), let page = warm[key], dirty.contains(ObjectIdentifier(page.web)) else { continue }
            // Dec 14 c · the founder ("make it quicker to open journal, achievements"): on Me, the out-of-date Journal and
            // Achievements refresh after a 0.4 s pause instead of 1.5 s, so they're usually ready before you tap
            guard await waitIdle(0.4), warmKeysHere().contains(key), let p2 = warm[key], p2 === page, dirty.remove(ObjectIdentifier(page.web)) != nil else { if Task.isCancelled { return }; continue }
            drawn.remove(ObjectIdentifier(page.web))
            page.web.reload()
            try? await Task.sleep(nanoseconds: 450_000_000)
            if Task.isCancelled { return }
        }
    }

    private func allWebs() -> [WKWebView] { navs.flatMap { webs($0) } + warm.values.map { $0.web } }

    /// Dec 11 · the founder ("the app is so heavy… drains your battery"): only the page you're looking at runs its timers and
    /// animations. Every other live page (the other tabs, pages under the one on top, prebuilt pages, fresh copies being
    /// built) rests until it's shown again (window.__kzSetActive in the shared page code).
    func syncActive() {
        let front = visibleWeb
        var all = allWebs()
        all.append(contentsOf: buffers.values.map { $0.web })
        for w in all {
            let on = (w === front) ? "true" : "false"
            w.kzRun("window.__kzSetActive&&window.__kzSetActive(" + on + ");0")
        }
    }

    /// Polish · the first-open tour is running (the pages say so with the "tour" message). While it runs, the screen you're
    /// looking at is never rebuilt in front of you: the tour's own demo check-offs keep marking the other tabs out of date, and
    /// rebuilding the one on screen drew the tour step twice and lost the Next you pressed. It stays marked and refreshes later.
    var touring = false
    private func refreshIfStale(_ web: WKWebView?) {
        guard let web else { return }
        if touring && web === visibleWeb { return }
        guard dirty.remove(ObjectIdentifier(web)) != nil else { return }
        reloadQuietly(web)
    }

    private func reloadQuietly(_ w: WKWebView) {
        // Oct 25 v: a tab's main screen is rebuilt off screen and swapped in once it's fully drawn, so switching tabs
        // quickly never lands on a half-loaded page (the founder: "the add task thing isn't there / didn't load in quick enough")
        if let i = (0..<Self.roots.count).first(where: { rootWeb($0) === w }), navs[i]?.viewControllers.count == 1 { rebuild(i); return }
        // no slide-in animation on a quiet reload
        drawn.remove(ObjectIdentifier(w))
        w.evaluateJavaScript("try{sessionStorage.removeItem('kz_vtdir')}catch(e){}") { _, _ in w.reload() }
    }

    // MARK: Buffered refresh of the 5 tab screens (Oct 25 v)
    private var buffers: [Int: KaizenPage] = [:]
    private var rebuffer = Set<Int>()

    private func rebuild(_ i: Int) {
        if buffers[i] != nil { rebuffer.insert(i); return }   // one fresh copy at a time; again once it lands
        let web = makeWeb(tab: i, pushed: false)
        let page = KaizenPage(web: web)
        warmHost.frame = view.bounds
        web.frame = warmHost.bounds
        warmHost.addSubview(web)
        buffers[i] = page
        load(web, Self.rootURL(i))
        // if the page never says it's drawn, swap anyway after a moment
        Task { @MainActor [weak self, weak web] in
            try? await Task.sleep(nanoseconds: 2_500_000_000)
            guard let self, let web, self.buffers[i]?.web === web else { return }
            // Nov 14 (the founder: "sometimes it doesn't even load the page"): a fresh copy that never drew is thrown away instead of
            // being swapped in blank; the old screen stays and is refreshed again the next time you open the tab
            if self.drawn.contains(ObjectIdentifier(web)) || (web.url != nil && !web.isLoading) { _ = self.bufferReady(web); return }
            self.buffers.removeValue(forKey: i); self.rebuffer.remove(i); self.retire(web, for: nil)
            if let old = self.rootWeb(i) { self.dirty.insert(ObjectIdentifier(old)) }
            if self.waitingTab == i { self.finishWait(i) }
        }
    }

    /// The fresh copy has drawn its first frame: put it in place of the old one (cross-fade if you're looking at it).
    @discardableResult
    func bufferReady(_ web: WKWebView) -> Bool {
        guard let i = buffers.first(where: { $0.value.web === web })?.key, let page = buffers.removeValue(forKey: i), let n = navs[i] else { return false }
        let old = rootWeb(i)
        if touring, let old, old === visibleWeb {   // Polish · never over a tour step: drop it, the tab refreshes later
            rebuffer.remove(i); retire(page.web, for: nil); dirty.insert(ObjectIdentifier(old))
            if waitingTab == i { finishWait(i) }
            return true
        }
        if n.viewControllers.count == 1 {
            let swap = {
                n.setViewControllers([page], animated: false)
                page.attach()
                page.view.layoutIfNeeded()
            }
            if n === selectedViewController, n.view.window != nil {
                // Nov 14 f (the founder: Growth "glitches and looks like it's loading another tab for a millisecond"): moving the
                // fresh page into place can show one empty frame before it draws. A still picture of the old screen stays on
                // top while that happens, then fades away, so you only ever see the old screen turn into the new one.
                let still = n.view.snapshotView(afterScreenUpdates: false)
                if let still { still.frame = n.view.bounds; still.isUserInteractionEnabled = false; n.view.addSubview(still) }
                swap()
                if let still {
                    UIView.animate(withDuration: 0.18, delay: 0.12, options: [.allowUserInteraction, .curveEaseOut], animations: { still.alpha = 0 }, completion: { _ in still.removeFromSuperview() })
                }
            } else { swap() }
            if let old, old !== page.web { retire(old, for: page.web) }
        } else {
            retire(page.web, for: nil)   // a deeper page was opened meanwhile: keep what's there, it reloads the old way
            if let old { old.evaluateJavaScript("try{sessionStorage.removeItem('kz_vtdir')}catch(e){}") { _, _ in old.reload() } }
        }
        // Polish · a second refresh asked for while this one was building used to start the moment this copy landed, even on the
        // tab you're looking at, so a second fresh copy cross-faded in over the first. On screen, it waits (marked out of date).
        if rebuffer.remove(i) != nil { if rootWeb(i) === visibleWeb, let w = rootWeb(i) { dirty.insert(ObjectIdentifier(w)) } else { rebuild(i) } }
        if waitingTab == i { finishWait(i) }
        return true
    }

    private func retire(_ w: WKWebView, for replacement: WKWebView?) {
        dirty.remove(ObjectIdentifier(w))
        if let nb = notifyBridge, nb.web === w || nb.web == nil, let r = replacement, let b = r.navigationDelegate as? KaizenBridge {
            notifyBridge = b; UNUserNotificationCenter.current().delegate = b
        }
        w.stopLoading()
        w.configuration.userContentController.removeAllScriptMessageHandlers()
        w.removeFromSuperview()
    }

    /// iOS killed one screen's page (low memory): rebuild just that screen.
    func restart(_ web: WKWebView, tab: Int) {
        if rootWeb(tab) === web { load(web, Self.rootURL(tab)) } else { web.reload() }
    }
}

// MARK: - Bridge between the Kaizen page and iPhone features

@MainActor
final class KaizenBridge: NSObject, WKScriptMessageHandler, WKNavigationDelegate, WKUIDelegate, UNUserNotificationCenterDelegate {
    // Dec 9 · the founder: Quick note asked for the microphone every single time. The web view asks per page load by default; the
    // app's own pages are allowed here, so only iOS's one-time microphone permission is left.
    @available(iOS 15.0, *)
    func webView(_ webView: WKWebView, requestMediaCapturePermissionFor origin: WKSecurityOrigin, initiatedByFrame frame: WKFrameInfo,
                 type: WKMediaCaptureType, decisionHandler: @escaping (WKPermissionDecision) -> Void) {
        decisionHandler(origin.protocol == "kaizen" ? .grant : .prompt)
    }

    static var lastChk = Date.distantPast   // Dec 3: when a check-off was last pressed
    static let pick = UISelectionFeedbackGenerator()
    static var chkTap = false, chkWin = false   // Dec 21 · QA 11: one tap and one done buzz per check-off
    weak var web: WKWebView?
    weak var tabs: KaizenTabs?
    var tab = 0
    var allowNext = false   // the app itself asked this screen to load a page

    // MARK: Keyboard: nothing moves (Oct 22)
    // iOS normally slides the whole web view (header, background, everything) to "reveal" the box you tapped.
    // From the tap until the keyboard has finished opening (or closing), the scroll position is held exactly
    // where it was. Afterwards the page checks the box itself and lifts only that box's sheet if the keyboard covers it.
    private var kbHold: CGPoint?
    private var kbWatch: NSKeyValueObservation?
    private var kbToken = 0

    func keepStillForKeyboard(_ web: WKWebView) {
        kbWatch = web.scrollView.observe(\.contentOffset, options: [.new]) { [weak self] sv, _ in
            MainActor.assumeIsolated {
                // Dec 8 (the founder): pages only move up and down. Anything that pokes past the edge can't slide the page sideways.
                if sv.contentOffset.x != 0 { sv.contentOffset = CGPoint(x: 0, y: sv.contentOffset.y) }
                guard let self, let hold = self.kbHold, sv.contentOffset != hold else { return }
                sv.contentOffset = hold
            }
        }
        let nc = NotificationCenter.default
        nc.addObserver(self, selector: #selector(kbWillMove(_:)), name: UIResponder.keyboardWillShowNotification, object: nil)
        nc.addObserver(self, selector: #selector(kbWillMove(_:)), name: UIResponder.keyboardWillHideNotification, object: nil)
        nc.addObserver(self, selector: #selector(kbDidShow(_:)), name: UIResponder.keyboardDidShowNotification, object: nil)
        nc.addObserver(self, selector: #selector(kbDidHide(_:)), name: UIResponder.keyboardDidHideNotification, object: nil)
    }

    private func holdScroll(for seconds: Double) {
        if kbHold == nil, let w = web { kbHold = w.scrollView.contentOffset }
        kbToken += 1
        let token = kbToken
        Task { @MainActor [weak self] in
            try? await Task.sleep(nanoseconds: UInt64(seconds * 1_000_000_000))
            guard let self, self.kbToken == token else { return }
            self.kbHold = nil
        }
    }

    @objc private func kbWillMove(_ n: Notification) { holdScroll(for: 1.2) }

    @objc private func kbDidShow(_ n: Notification) {
        holdScroll(for: 0.12)
        Task { @MainActor [weak self] in
            try? await Task.sleep(nanoseconds: 150_000_000)
            self?.web?.kzRun("window.__kzKbShown && window.__kzKbShown();0")
        }
    }

    @objc private func kbDidHide(_ n: Notification) { holdScroll(for: 0.12) }

    // Runs inside the page before Kaizen's own code. It makes the existing theme use native features
    // without changing the theme: vibrate -> haptics, share/download -> share sheet, "installed" mode on.
    static let script = """
    (function () {
      if (window.KaizenNative) return;
      var post = function (m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} };
      window.KaizenNative = { version: 1 };
      var def = function (name, value) { try { Object.defineProperty(Navigator.prototype, name, { configurable: true, value: value }); } catch (e) {} };
      try { Object.defineProperty(Navigator.prototype, 'standalone', { configurable: true, get: function () { return true; } }); } catch (e) {}
      def('vibrate', function (p) { post({ type: 'haptic', n: Array.isArray(p) ? p.length : 1 }); return true; });
      // Dec 3 · the founder: haptics only on check-offs. Pressing a check-off control lets the next haptic through; nothing else does.
      var CHK = '.kzt-ck, .kz-tcheck, .kz-check, [data-kz-done], [data-tdo], [data-kzmo-day], [data-q-clean]';
      var chk = function (e) { try { var t = e.target; if (t && t.closest && t.closest(CHK)) post({ type: 'chk' }); } catch (er) {} };
      document.addEventListener('pointerdown', chk, true); document.addEventListener('click', chk, true);
      var toB64 = function (blob) { return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(String(r.result).split(',')[1] || ''); }; r.onerror = rej; r.readAsDataURL(blob); }); };
      var sendFile = function (blob, name, text) { return toB64(blob).then(function (d) { post({ type: 'file', name: name || 'kaizen-file', data: d, text: text || '' }); }); };
      def('canShare', function (d) { return !!d; });
      def('share', function (d) {
        d = d || {}; var f = d.files && d.files[0], text = [d.text, d.url].filter(Boolean).join(' ');
        if (f) return sendFile(f, f.name, text);
        post({ type: 'text', text: text }); return Promise.resolve();
      });
      var click = HTMLAnchorElement.prototype.click;
      HTMLAnchorElement.prototype.click = function () {
        if (this.download && /^blob:/.test(this.href)) { var name = this.download; fetch(this.href).then(function (r) { return r.blob(); }).then(function (b) { return sendFile(b, name); }); return; }
        return click.apply(this, arguments);
      };
      // Oct 22: on-device backup. If the page's storage is empty but the app holds a backup, put it back before Kaizen starts.
      // After that, every change is mirrored to a file inside the app (debounced, and right away when you leave the app).
      var KEEP = /^(kz_|kzreset$|kzreset_done$)/;
      var snap = function () { try { var o = {}; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (KEEP.test(k)) o[k] = localStorage.getItem(k); } return JSON.stringify(o); } catch (e) { return null; } };
      try {
        var V = window.__kzVaultData, has = false;
        for (var i = 0; i < localStorage.length; i++) { if (KEEP.test(localStorage.key(i) || '')) { has = true; break; } }
        var wiped = false; try { wiped = localStorage.getItem('kzvault_wiped') === '1'; } catch (e) {}
        if (!has && !wiped && V && typeof V === 'object') { var n = 0; for (var k in V) { if (KEEP.test(k) && typeof V[k] === 'string') { localStorage.setItem(k, V[k]); n++; } } if (n) post({ type: 'log', msg: 'KZ restored ' + n + ' items from the on-device backup' }); }
      } catch (e) {}
      window.__kzVaultData = null;
      var last = snap(), vt = 0;
      var flush = function () { clearTimeout(vt); vt = 0; var s = snap(); if (s !== null && s !== last) { last = s; post({ type: 'vault', data: s }); } };
      var soon = function () { if (!vt) vt = setTimeout(flush, 1200); };
      // Oct 22 (live tabs): a real change you made (right after a tap) tells the app, so the other tabs refresh
      var touched = 0, dt = 0; ['touchend', 'click', 'keyup', 'change'].forEach(function (ev) { document.addEventListener(ev, function () { touched = Date.now(); }, true); });
      // Dec 19 · the founder: the tab bar stays one fixed size (no shrink on scroll), so the page no longer reports its scrolling for it
      var bz = 0; ['touchstart', 'touchmove', 'scroll'].forEach(function (ev) { document.addEventListener(ev, function () { var t = Date.now(); if (t - bz > 500) { bz = t; post({ type: 'busy' }); } }, { capture: true, passive: true }); });
      var dirty = function () { if (dt || Date.now() - touched > 4000) return; dt = setTimeout(function () { dt = 0; post({ type: 'dirty' }); }, 250); };
      try { var SP = Storage.prototype; ['setItem', 'removeItem', 'clear'].forEach(function (m) { var f = SP[m]; SP[m] = function (k, v) { var ls = false, before = null; try { ls = this === window.localStorage; if (ls && m === 'setItem') before = this.getItem(k); } catch (e) {} var r = f.apply(this, arguments); try { if (ls) { soon(); if (m !== 'setItem' || (/^kz_/.test(String(k)) && !/^kz_(visit|climbseen|summitseen|shieldseen|weekseen|quoteseen|qseen|rateprompt|uxremcard|remasked|lastBackup|installx|installed|terms)$/.test(String(k)) && before !== String(v))) dirty(); } } catch (e) {} return r; }; }); } catch (e) {}
      document.addEventListener('visibilitychange', function () { if (document.hidden) flush(); });
      window.addEventListener('pagehide', flush);
      var demo = function () { try { return localStorage.getItem('kzdemo_on') === '1'; } catch (e) { return false; } };
      document.addEventListener('kz:alldone', function () { if (!demo()) post({ type: 'alldone' }); });
      window.addEventListener('error', function (e) { if (!e.target || e.target === window) post({ type: 'log', msg: 'KZJS ' + e.message + ' @' + e.lineno }); }, true);
      // Oct 22: tell the app once the first frame is drawn, so a new screen only slides in when it's ready
      // Oct 25 w: "drawn" means settled: the pictures on screen have loaded and nothing has changed for ~90 ms (late parts
      // added by the page's add-ons included), at most 700 ms. Screens slide in, and refreshed tabs swap in, only then.
      window.__kzSettle = function (max) {
        return new Promise(function (done) {
          var t0 = Date.now(), last = Date.now(), mo = null, cap = max || 700, gate = function () { return !window.__kzGate || document.documentElement.classList.contains('kz-dressed'); };
          if (window.__kzGate) cap = Math.max(cap, 3200);   // Oct 28: the page says when it's finished (kzgate-1028.js); wait for that, up to 1.7 s
          try { mo = new MutationObserver(function () { last = Date.now(); }); mo.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true }); } catch (e) {}
          var imgs = function () { var h = innerHeight, ok = true; Array.prototype.forEach.call(document.images, function (i) { var r = i.getBoundingClientRect(); if (r.width && r.bottom > 0 && r.top < h && !i.complete) ok = false; }); return ok; };
          var check = function () { var now = Date.now(); if ((now - last > 90 && imgs() && gate()) || now - t0 > cap) { if (mo) mo.disconnect(); done(1); } else requestAnimationFrame(check); };
          requestAnimationFrame(function () { requestAnimationFrame(check); });
        });
      };
      // Dec 15 · the founder (fresh install): the launch logo must hand straight over to setup's big background logo. While setup
      // is coming, the page holds "painted" until that logo sits at the centre in the launch logo's exact place (up to 3.5 s).
      var setupDue = function () { try { var K = window.KZ, w = document.getElementById('kz-welcome'); return !!(w && K && K.get && !K.get('welcomed', 0) && !(K.goals && K.goals().length) && !(K.shownDays && K.shownDays().length)); } catch (e) { return false; } };
      var painted = function () { window.__kzSettle(700).then(function () { var t0 = Date.now(); (function wait() { if (!setupDue() || document.querySelector('#kz-welcome .kzwl-bgmark') || Date.now() - t0 > 3500) post({ type: 'painted' }); else setTimeout(wait, 40); })(); }); };
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', painted); else painted();
      var ready = function () {
        try { document.documentElement.classList.add('kz-native', 'kz-standalone'); } catch (e) {}
        var s = document.createElement('style'); s.textContent = '.kz-native [data-kz-open-install]{display:none!important}'; document.head.appendChild(s);
        setTimeout(function () { try { var K = window.KZ; if (!demo() && K && K.get && K.get('alldone', '') === K.key(K.today())) post({ type: 'alldone' }); } catch (e) {} }, 800);
      };
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
    })();
    """

    #if DEBUG
    // Debug only: mark the build, and in demo mode switch off the XP test boost so the fake account shows real numbers
    static let debugFlags = """
    window.KZ_DEBUG = 1;
    try { if (localStorage.getItem('kzdemo_on') === '1') Object.defineProperty(window, 'KZ_DEV_XP', { get: function () { return 0; }, set: function () {}, configurable: false }); } catch (e) {}
    """
    #endif

    // Messages from the page
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        // Security (Oct 21): only Kaizen's own top-level page may use the bridge — never an iframe or a website
        guard message.frameInfo.isMainFrame, message.frameInfo.request.url?.scheme?.lowercased() == "kaizen" else { return }
        guard let body = message.body as? [String: Any], let type = body["type"] as? String else { return }
        switch type {
        case "tick":   // Dec 3: no more tap on every button press (haptics only on check-offs)
            break
        case "srStart":    // Dec 13 · dictation starts (Quick note, Journal)
            if let wv = message.webView { KaizenDictate.shared.start(wv, lang: body["lang"] as? String ?? "en-US", words: body["words"] as? [String] ?? []) }
        case "srStop":
            KaizenDictate.shared.stop()
        case "copyText":   // Dec 13 · Add friends: copy your invite link
            if let t = body["text"] as? String, t.count < 2000 { UIPasteboard.general.string = t; UIImpactFeedbackGenerator(style: .light).impactOccurred() }
        case "scanQR":     // Dec 13 · Add friends: scan a friend's Kaizen QR code
            if let wv = message.webView { KaizenScan.shared.start(from: wv) }
        case "friendInvite":   // Dec 11 · Friends: pick a contact (no Contacts permission needed), then iMessage them your username
            if let text = body["text"] as? String { KaizenInvite.shared.start(text: text) }
        case "appleSignIn":   // Dec 11 · Friends: Sign in with Apple. The page gets back K.appleResult({user, idToken, rawNonce, ...})
            if let wv = message.webView { KaizenApple.shared.start(from: wv) }
        case "pushRegister":   // Dec 12 · Friends: signed in, so register this phone for friend-request notifications
            Task { @MainActor in KaizenPush.register() }
        case "pick":      // Dec 22: the finger slides to another row in the logo's menu (Apple's own light tick)
            KaizenBridge.pick.selectionChanged(); KaizenBridge.pick.prepare()
        case "land":      // Dec 22: a tree drop arrives, and the wheel stops
            UINotificationFeedbackGenerator().notificationOccurred(.success)
        case "tapFeel":   // Dec 10: a light tap the page asks for on purpose (setup chips, the tour's finger)
            UIImpactFeedbackGenerator(style: .light).impactOccurred()
        case "tourBackThenTab":   // Dec 11: the tour presses Back on Journal, then a tab
            if let i = (body["i"] as? NSNumber)?.intValue {
                var from: CGPoint? = nil
                if let fx = (body["fx"] as? NSNumber)?.doubleValue, let fy = (body["fy"] as? NSNumber)?.doubleValue, let wv = message.webView, let tv = tabs?.view {
                    from = wv.convert(CGPoint(x: fx, y: fy), to: tv)
                }
                tabs?.tourBackThenTab(i, from: from, stage: body["stage"] as? String)
            }
        case "tour":   // Polish: the first-open tour started or ended (screens on view aren't rebuilt while it runs)
            let on = (body["on"] as? Bool) ?? false
            if tabs?.touring == true && !on { tabs?.touring = false; tabs?.tourEnded(except: message.webView); tabs?.refreshHidden() } else { tabs?.touring = on }
        case "tourMove":   // Polish: the tour moves to tab i; the app presses it, switches, and hands the page its step
            if let i = (body["i"] as? NSNumber)?.intValue, let stage = body["stage"] as? String {
                var from: CGPoint? = nil
                if let fx = (body["fx"] as? NSNumber)?.doubleValue, let fy = (body["fy"] as? NSNumber)?.doubleValue, let wv = message.webView, let tv = tabs?.view {
                    from = wv.convert(CGPoint(x: fx, y: fy), to: tv)
                }
                tabs?.tourMove(i, stage: stage, from: from, finger: (body["finger"] as? Bool) ?? true, open: body["open"] as? String)
            }
        case "polish":   // Dec 15 · the founder: like Wispr Flow, dictated text is cleaned up on the phone (Apple's on-device model)
            if let id = body["id"] as? String, let text = body["text"] as? String, !text.isEmpty, text.count < 6000, let wv = message.webView {
                Task { @MainActor in
                    let out = await KaizenPolish.run(text, note: body["note"] as? Bool ?? false)
                    let payload: [String: Any] = ["id": id, "text": out ?? NSNull()]
                    if let d = try? JSONSerialization.data(withJSONObject: payload), let j = String(data: d, encoding: .utf8) {
                        wv.evaluateJavaScript("window.__kzpolish&&window.__kzpolish(\(j));0", completionHandler: nil)
                    }
                }
            }
        case "fingerTab":   // Dec 10: the tour's orange finger presses a tab on Apple's tab bar (drawn above the bar)
            if let i = (body["i"] as? NSNumber)?.intValue {
                // Dec 10 f · the founder: the finger can start where your eyes are (the tour card) and glide down to the tab
                var from: CGPoint? = nil
                if let fx = (body["fx"] as? NSNumber)?.doubleValue, let fy = (body["fy"] as? NSNumber)?.doubleValue, let wv = message.webView, let tv = tabs?.view {
                    from = wv.convert(CGPoint(x: fx, y: fy), to: tv)
                }
                tabs?.fingerTab(i, from: from)
            }
        case "skel":   // Dec 13 · the founder: the loading skeleton follows Today as it really is. Today sends its layout; next launch draws it.
            if let sk = body["s"] as? String, sk.count < 4000 { UserDefaults.standard.set(sk, forKey: "kzSkel") }
        case "chk":    // a check-off control was pressed
            KaizenBridge.lastChk = Date(); KaizenBridge.chkTap = true; KaizenBridge.chkWin = true
        case "buzz":   // Oct 30: the timer's alarm, "Buzz only" or with sound. The phone's real vibration, stronger than a tap.
            AudioServicesPlaySystemSound(kSystemSoundID_Vibrate)
        case "haptic":
            guard Date().timeIntervalSince(KaizenBridge.lastChk) < 2.5 else { return }   // Dec 3: only check-offs buzz
            // Dec 21 · QA 11: one check-off gives one tap and at most one "done" buzz. Anything else in the window (like opening the timer) stays quiet.
            if (body["n"] as? Int ?? 1) > 1 {
                guard KaizenBridge.chkWin else { return }; KaizenBridge.chkWin = false
                UINotificationFeedbackGenerator().notificationOccurred(.success)
            } else {
                guard KaizenBridge.chkTap else { return }; KaizenBridge.chkTap = false
                UIImpactFeedbackGenerator(style: .medium).impactOccurred()
            }
        case "file":
            // Security (Oct 25): share files are at most 12 MB
            guard let name = body["name"] as? String, let b64 = body["data"] as? String, b64.utf8.count < 16_000_000,
                  let data = Data(base64Encoded: b64), data.count < 12_000_000 else { return }
            // Security (Oct 21): keep only the file name, so a name like "../../x" can't write outside the temp folder
            let safeName = (name as NSString).lastPathComponent
            guard !safeName.isEmpty, safeName != ".", safeName != ".." else { return }
            let url = FileManager.default.temporaryDirectory.appendingPathComponent(safeName)
            try? data.write(to: url, options: .atomic)
            var items: [Any] = [url]
            if let text = body["text"] as? String, !text.isEmpty { items.append(KaizenLinks.cleanShare(text)) }
            presentShare(items)
        case "text":
            if let text = body["text"] as? String, !text.isEmpty { presentShare([KaizenLinks.cleanShare(text)]) }
        case "log":
            #if DEBUG
            print(String(((body["msg"] as? String) ?? "").prefix(500)))
            #endif
        case "vault":   // Oct 22: on-device backup of the page's saved data
            if let data = body["data"] as? String { KaizenVault.save(data) }
        case "wipe":    // Oct 22: "Delete my data" - also clear everything Kaizen keeps outside the page
            KaizenVault.save("{}")
            let defaults = UserDefaults.standard
            for key in defaults.dictionaryRepresentation().keys where key.hasPrefix("kz.") { defaults.removeObject(forKey: key) }
            let center = UNUserNotificationCenter.current()
            center.removeAllPendingNotificationRequests()
            center.removeAllDeliveredNotifications()
            let tmp = FileManager.default.temporaryDirectory
            if let files = try? FileManager.default.contentsOfDirectory(at: tmp, includingPropertiesForKeys: nil) {
                for f in files { try? FileManager.default.removeItem(at: f) }
            }
            // let the page show "Done. Everything is deleted." for a moment, then start every tab over
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) { [weak self] in self?.tabs?.afterWipe() }
        case "review":   // Oct 22: Apple's rating prompt - the page only asks right after a real win, at most every 120 days
            // Security (Oct 25): at most once per app launch, whatever the page asks
            if !KaizenLinks.reviewAsked, let scene = UIApplication.shared.connectedScenes.first(where: { $0.activationState == .foregroundActive }) as? UIWindowScene {
                KaizenLinks.reviewAsked = true
                AppStore.requestReview(in: scene)
            }
        case "pageScroll":   // Oct 22: while a sheet or pop-up is open, the page behind it can't scroll at all
            let on = (body["on"] as? Bool) ?? true
            web?.scrollView.isScrollEnabled = on
            // Oct 23: and the tab bar steps aside, like any iOS sheet, so the sheet's bottom buttons (Lock in, Add goal, Share...) can be tapped
            tabs?.overlay(open: !on, from: message.webView)
        case "dragLock":   // Nov 15: while a Plan task is lifted to move it, the page can't scroll (a scroll would cancel the drag)
            let on = (body["on"] as? Bool) ?? false
            let sv = (message.webView ?? web)?.scrollView
            sv?.isScrollEnabled = !on
            sv?.panGestureRecognizer.isEnabled = !on
        case "kbHold":   // Oct 22: a text box was just tapped - hold the view still until the keyboard is up
            holdScroll(for: 0.7)
        case "dirty":   // Oct 22 (live tabs): saved data changed on this screen
            tabs?.busy(); tabs?.changed(from: message.webView)
        case "barHold":   // Dec 19: Settings on Me slid in (on) or went back (off); the tab bar hides for it like any page
            tabs?.barHold((body["on"] as? Bool) == true, from: message.webView)
        case "bar":     // Dec 12 b: scrolling down shrinks the tab bar, scrolling up or a tap grows it back
            tabs?.setBar(small: (body["small"] as? Bool) == true, from: message.webView)
        case "warmGoal":   // Dec 14 d: a finger landed on a habit, goal or quit on Today
            if let id = body["id"] as? String { tabs?.warmGoal(id) }
        case "busy":    // Dec 12: you touched or scrolled (sent at most twice a second)
            tabs?.busy()
        case "painted":   // Oct 22: the page has drawn its first frame (a new screen can slide in now)
            if let wv = message.webView, !wv.isOpaque { wv.isOpaque = true }
            tabs?.pageReady(message.webView)
        case "tabFrames":   // Dec 9: the first-open tour points at Today, Plan and Me on the tab bar
            if let wv = message.webView { tabs?.sendTabFrames(to: wv) }
        case "widget":   // Dec 14 (the founder): Home Screen widgets. Today sends a few numbers; they're kept in the app group the widget reads.
            if let j = body["json"] as? String, let d = UserDefaults(suiteName: "group.co.kaizencode.kaizen"), d.string(forKey: "today") != j {
                d.set(j, forKey: "today")
                WidgetCenter.shared.reloadAllTimelines()
            }
        case "alldone":
            KaizenReminders.skipTonight()
        case "remindersOff":   // "Turn off reminders" in the Reminders sheet
            KaizenReminders.disable()
        case "notifySync":
            // Oct 25 r: reminders you set (Me → Reminders). The page sends the exact reminders for the coming days, already
            // written with only what's left; the phone checks them and keeps exactly those (ids "kzn-"). Sent again after
            // every check-off, so finishing everything removes the rest of today's.
            let items = body["items"] as? [[String: Any]] ?? []
            let on = body["on"] as? Bool ?? false
            let ask = body["ask"] as? Bool ?? false
            KaizenNotify.sync(items, on: on, ask: ask) { [weak self, weak wv = message.webView] ok in
                if ask && !ok { self?.notificationsOff() }
                KaizenNotify.report(to: wv)
            }
        case "notifyStatus":   // Nov 14 i: the Reminders sheet shows what this phone really has scheduled
            KaizenNotify.report(to: message.webView)
        case "notifyTest":     // Nov 14 i: "Send a test" in the Reminders sheet, arrives in 5 seconds
            KaizenNotify.test { [weak wv = message.webView] in KaizenNotify.report(to: wv) }
        case "todoSync":
            // To-dos with a set time: the page sends every upcoming reminder; the phone keeps exactly those
            let items = body["items"] as? [[String: Any]] ?? []
            let ask = body["ask"] as? Bool ?? false
            let keepTimer = body["tm"] == nil   // Dec 4: only pages with the timer (they send tm) may change its "Time's up"
            KaizenTodoReminders.sync(items, ask: ask, keepTimer: keepTimer) { [weak self, weak wv = message.webView] ok in
                if ask && !ok { self?.notificationsOff() }
                KaizenNotify.report(to: wv)
            }
        default:
            break
        }
    }

    // Links: Kaizen's own pages stay in the app, every website (like the Shop) opens in Safari.
    // The Reminders button opens a calendar file; here it schedules real notifications instead.
    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction) async -> WKNavigationActionPolicy {
        guard let url = navigationAction.request.url else { return .allow }
        if handleReminderLink(url) { return .cancel }
        let scheme = url.scheme?.lowercased() ?? ""
        // Oct 22 (live tabs + native screens): tab links switch tabs, deeper pages slide in as their own screen
        if scheme == "kaizen", navigationAction.targetFrame?.isMainFrame ?? true {
            if allowNext { allowNext = false; return .allow }
            if navigationAction.navigationType != .reload, navigationAction.navigationType != .backForward,
               let tabs, tabs.route(url, from: webView, tab: tab) { return .cancel }
        }
        if scheme == "kaizen" || scheme == "about" || scheme == "blob" || scheme == "data" { return .allow }
        if scheme != "http" && scheme != "https" {
            // Security (Oct 25): only mail, messages and phone links may leave the app; any other app's link is dropped
            if KaizenLinks.external(url) { _ = await UIApplication.shared.open(url) }
            return .cancel
        }
        let isMainFrame = navigationAction.targetFrame?.isMainFrame ?? true
        if isMainFrame {
            _ = await UIApplication.shared.open(url)
            return .cancel
        }
        // Security (Oct 25): Kaizen never shows a website inside a page (no iframes from the internet)
        return .cancel
    }

    // window.open(...) and target="_blank"
    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
                 for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        guard let url = navigationAction.request.url else { return nil }
        if handleReminderLink(url) { return nil }
        if url.scheme == "kaizen" { if let tabs, tabs.route(url, from: webView, tab: tab) { return nil }; webView.load(URLRequest(url: url)) } else if KaizenLinks.external(url) { UIApplication.shared.open(url) }   // Security (Oct 25): same allowlist as links
        return nil
    }

    // If iOS ever kills the page's web process (low memory in the background, a crash), load it again
    // instead of leaving a blank screen. Your data lives in local storage, so nothing is lost.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        if let tabs { tabs.restart(webView, tab: tab) } else { webView.load(URLRequest(url: kaizenHome)) }
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        tabs?.syncActive()   // Dec 11: a page that finished loading behind the one you see starts out resting
        if KaizenTextSize.percent != KaizenTextSize.atLaunch { webView.evaluateJavaScript(KaizenTextSize.apply, completionHandler: nil) }   // Dec 21: the page's own script still has the launch size
        if let tabs, tabs.visibleWeb !== webView { return }   // quiet background reloads do not need to reschedule
        KaizenReminders.refresh()   // keeps the next two weeks of reminders scheduled
    }

    // Show alerts and confirm() dialogs from the page as iPhone alerts
    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo) async {
        await withCheckedContinuation { (done: CheckedContinuation<Void, Never>) in
            let a = UIAlertController(title: nil, message: message, preferredStyle: .alert)
            a.addAction(UIAlertAction(title: "OK", style: .default) { _ in done.resume() })
            if !present(a) { done.resume() }
        }
    }

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo) async -> Bool {
        await withCheckedContinuation { (done: CheckedContinuation<Bool, Never>) in
            let a = UIAlertController(title: nil, message: message, preferredStyle: .alert)
            a.addAction(UIAlertAction(title: "Cancel", style: .cancel) { _ in done.resume(returning: false) })
            a.addAction(UIAlertAction(title: "OK", style: .default) { _ in done.resume(returning: true) })
            if !present(a) { done.resume(returning: false) }
        }
    }

    // Show reminders even while the app is open
    nonisolated func userNotificationCenter(_ center: UNUserNotificationCenter, willPresent notification: UNNotification) async -> UNNotificationPresentationOptions {
        [.banner, .sound]
    }

    // Dec 4: the evening reminder carries tonight's question; tapping it opens How was today? on Today
    nonisolated func userNotificationCenter(_ center: UNUserNotificationCenter, didReceive response: UNNotificationResponse) async {
        // Dec 12: a friend request (or accept) notification opens the Feed tab
        if (response.notification.request.content.userInfo["open"] as? String) == "feed" {
            await MainActor.run { if let t = KaizenTabs.current { t.show(3) } else { KaizenTabs.pendingFeed = true } }
            return
        }
        guard (response.notification.request.content.userInfo["open"] as? String) == "tonight" else { return }
        await MainActor.run { if let t = KaizenTabs.current { t.openTonight() } else { KaizenTabs.pendingTonight = true } }
    }

    // MARK: helpers

    /// Kaizen's reminder files are named kaizen-remind-HHMM.ics (with evening rescue) or kaizen-remind-HHMM-am.ics.
    private func handleReminderLink(_ url: URL) -> Bool {
        let file = url.lastPathComponent
        guard file.hasPrefix("kaizen-remind-"), file.hasSuffix(".ics") else { return false }
        let code = file.dropFirst("kaizen-remind-".count).prefix(4)
        guard code.count == 4, let hhmm = Int(code) else { return false }
        let hour = hhmm / 100, minute = hhmm % 100, evening = !file.hasSuffix("-am.ics")
        web?.evaluateJavaScript("(window.KZ && KZ.treeNamed && KZ.treeNamed()) ? KZ.treeName() : ''") { [weak self] result, _ in
            let name = (result as? String).flatMap { $0.isEmpty ? nil : $0 } ?? "your tree"
            KaizenReminders.enable(hour: hour, minute: minute, evening: evening, treeName: name) { granted in
                self?.confirmReminders(granted: granted, hour: hour, minute: minute, evening: evening)
                // Dec 4: hand over to the current reminders (they list what's left and stop once you're done); syncing them
                // switches the old morning/8 PM pair off, so there are never doubles
                if granted { self?.web?.evaluateJavaScript("window.KZ&&KZ.notifySync&&KZ.notifySync(true);0", completionHandler: nil) }
            }
        }
        return true
    }

    private func confirmReminders(granted: Bool, hour: Int, minute: Int, evening: Bool) {
        let time = KaizenReminders.label(hour: hour, minute: minute)
        let text = granted
            ? "Reminders on: \(time) every morning" + (evening ? ", plus 8:00 PM on days you still have goals left." : ".")
            : "Notifications are off for Kaizen. Turn them on in iPhone Settings → Notifications → Kaizen."
        let js = "document.querySelectorAll('[data-kz-rem-done]').forEach(function(e){e.hidden=false;e.textContent=\(Self.jsString(text));});"
        web?.evaluateJavaScript(js, completionHandler: nil)
        if granted { UINotificationFeedbackGenerator().notificationOccurred(.success) }
        if !granted, let settings = URL(string: UIApplication.openSettingsURLString) {
            let a = UIAlertController(title: "Turn on notifications", message: text, preferredStyle: .alert)
            a.addAction(UIAlertAction(title: "Not now", style: .cancel))
            a.addAction(UIAlertAction(title: "Open Settings", style: .default) { _ in UIApplication.shared.open(settings) })
            _ = present(a)
        }
    }

    private func notificationsOff() {
        guard let settings = URL(string: UIApplication.openSettingsURLString) else { return }
        let a = UIAlertController(title: "Turn on notifications",
                                  message: "Kaizen can't remind you about this to-do until notifications are on. iPhone Settings → Notifications → Kaizen.",
                                  preferredStyle: .alert)
        a.addAction(UIAlertAction(title: "Not now", style: .cancel))
        a.addAction(UIAlertAction(title: "Open Settings", style: .default) { _ in UIApplication.shared.open(settings) })
        _ = present(a)
    }

    static func jsString(_ s: String) -> String {
        let data = try? JSONSerialization.data(withJSONObject: [s])
        let arr = data.flatMap { String(data: $0, encoding: .utf8) } ?? "[\"\"]"
        return String(arr.dropFirst().dropLast())
    }

    private func presentShare(_ items: [Any]) {
        // Security (Oct 25): one share sheet at a time, at most one every 1.5 s
        guard Date().timeIntervalSince(KaizenLinks.lastShare) > 1.5 else { return }
        KaizenLinks.lastShare = Date()
        let sheet = UIActivityViewController(activityItems: items, applicationActivities: nil)
        if let pop = sheet.popoverPresentationController, let v = web {
            pop.sourceView = v
            pop.sourceRect = CGRect(x: v.bounds.midX, y: v.bounds.maxY - 80, width: 1, height: 1)
        }
        _ = present(sheet)
    }

    @discardableResult
    private func present(_ vc: UIViewController) -> Bool {
        let scenes = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
        guard var top = scenes.flatMap({ $0.windows }).first(where: { $0.isKeyWindow })?.rootViewController else { return false }
        while let next = top.presentedViewController { top = next }
        top.present(vc, animated: true)
        return true
    }
}

// MARK: - Reminders (iPhone notifications, scheduled on the phone itself)

@MainActor
enum KaizenReminders {
    private static let store = UserDefaults.standard
    private static let days = 14   // keeps 14 days scheduled; refreshed every time you open the app

    static func label(hour: Int, minute: Int) -> String {
        let h12 = hour % 12 == 0 ? 12 : hour % 12
        return "\(h12):" + String(format: "%02d", minute) + (hour >= 12 ? " PM" : " AM")
    }

    static func enable(hour: Int, minute: Int, evening: Bool, treeName: String, done: @escaping (Bool) -> Void) {
        store.set(true, forKey: "kz.rem.on")
        store.set(hour, forKey: "kz.rem.h")
        store.set(minute, forKey: "kz.rem.m")
        store.set(evening, forKey: "kz.rem.eve")
        store.set(treeName, forKey: "kz.rem.tree")
        Task { @MainActor in
            let granted = (try? await UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound, .badge])) ?? false
            if granted { refresh() }
            done(granted)
        }
    }

    /// Turns the daily reminders off and cancels every one already scheduled (to-do reminders are separate: "kzt-").
    static func disable() {
        store.set(false, forKey: "kz.rem.on")
        let center = UNUserNotificationCenter.current()
        Task { @MainActor in
            let pending = await center.pendingNotificationRequests()
            center.removePendingNotificationRequests(withIdentifiers: pending.map(\.identifier).filter { $0.hasPrefix("kz-am-") || $0.hasPrefix("kz-eve-") })
        }
    }

    /// Call when every goal is done today: removes tonight's rescue reminder.
    static func skipTonight() {
        let today = dayKey(Date())
        store.set(today, forKey: "kz.rem.skip")
        UNUserNotificationCenter.current().removePendingNotificationRequests(withIdentifiers: ["kz-eve-\(today)"])
    }

    static func refresh() {
        guard store.bool(forKey: "kz.rem.on") else { return }
        let center = UNUserNotificationCenter.current()
        let hour = store.integer(forKey: "kz.rem.h"), minute = store.integer(forKey: "kz.rem.m")
        let evening = store.bool(forKey: "kz.rem.eve")
        let skip = store.string(forKey: "kz.rem.skip") ?? ""
        Task { @MainActor in
            let pending = await center.pendingNotificationRequests()
            let old = pending.map(\.identifier).filter { $0.hasPrefix("kz-am-") || $0.hasPrefix("kz-eve-") }   // Dec 4: was "kz-", which also deleted the trial reminder ("kz-trial")
            center.removePendingNotificationRequests(withIdentifiers: old)
            let cal = Calendar.current, now = Date()
            // Oct 23 (Phase 3): never more than two a day. These are planned every time Kaizen opens, so "offset" is also
            // how many days you've been away on that day. Days 0-2: the morning nudge, plus the 8 PM rescue (skipped tonight
            // once every goal is done). From day 3 away: one gentle "welcome back" in the morning, no rescue, and from day 7
            // only every third day. Nothing past two weeks.
            for offset in 0..<days {
                guard let day = cal.date(byAdding: .day, value: offset, to: cal.startOfDay(for: now)) else { continue }
                let key = dayKey(day)
                if offset >= 3 {
                    if offset >= 7 && (offset - 7) % 3 != 0 { continue }
                    add(center, id: "kz-am-\(key)", day: day, hour: hour, minute: minute, now: now,
                        title: "Welcome back whenever you're ready", body: "Nothing resets. One check-off is enough to start again.")
                    continue
                }
                add(center, id: "kz-am-\(key)", day: day, hour: hour, minute: minute, now: now,
                    title: "Plan today", body: "Check today's goals. One small step at a time.")
                if evening && key != skip {
                    add(center, id: "kz-eve-\(key)", day: day, hour: 20, minute: 0, now: now,
                        title: "Goals left today", body: "There's still time. One small step still counts.")
                }
            }
        }
    }

    private static func add(_ center: UNUserNotificationCenter, id: String, day: Date, hour: Int, minute: Int,
                            now: Date, title: String, body: String) {
        var parts = Calendar.current.dateComponents([.year, .month, .day], from: day)
        parts.hour = hour
        parts.minute = minute
        guard let fire = Calendar.current.date(from: parts), fire > now else { return }
        let content = UNMutableNotificationContent()
        content.title = title
        content.body = body
        content.sound = .default
        let trigger = UNCalendarNotificationTrigger(dateMatching: parts, repeats: false)
        center.add(UNNotificationRequest(identifier: id, content: content, trigger: trigger), withCompletionHandler: nil)
    }

    private static func dayKey(_ d: Date) -> String {
        let c = Calendar.current.dateComponents([.year, .month, .day], from: d)
        return String(format: "%04d%02d%02d", c.year ?? 0, c.month ?? 0, c.day ?? 0)
    }
}

// MARK: - On-device backup (Oct 22)
// A copy of everything Kaizen saves, kept in the app's own Application Support folder (included in iPhone backups).
// If iOS ever clears the web view's storage, the page restores itself from this copy on the next launch.
// Deleting your data in Kaizen also empties this copy.
enum KaizenVault {
    private static let queue = DispatchQueue(label: "kaizen.vault", qos: .utility)
    static var url: URL? {
        guard let dir = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask).first?
            .appendingPathComponent("Kaizen", isDirectory: true) else { return nil }
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        return dir.appendingPathComponent("data.json")
    }
    static func save(_ json: String) {
        guard json.utf8.count < 8_000_000, let data = json.data(using: .utf8) else { return }
        queue.async {
            guard (try? JSONSerialization.jsonObject(with: data)) is [String: Any], let url else { return }
            try? data.write(to: url, options: [.atomic, .completeFileProtection])   // Security (Oct 25, the founder): locked whenever the phone is locked
        }
    }
    static func bootScript() -> String? {
        guard let url, let data = try? Data(contentsOf: url), data.count < 8_000_000,
              (try? JSONSerialization.jsonObject(with: data)) is [String: Any],
              let json = String(data: data, encoding: .utf8) else { return nil }
        return "window.__kzVaultData = " + json + ";"
    }
}

// MARK: - Security (Oct 25): which links may leave the app, and share text clean-up

@MainActor
enum KaizenLinks {
    static var lastShare = Date.distantPast
    static var reviewAsked = false
    /// Only mail, messages and phone links open other apps. Web links open in Safari (handled by the caller).
    static func external(_ url: URL) -> Bool {
        let s = url.scheme?.lowercased() ?? ""
        return s == "mailto" || s == "sms" || s == "tel" || s == "https" || s == "http"
    }
    /// The old Shopify test-store address never goes out in a share.
    static func cleanShare(_ text: String) -> String {
        let t = String(text.prefix(4000))
        guard let re = try? NSRegularExpression(pattern: "https?://[^\\s]*myshopify\\.com[^\\s]*", options: [.caseInsensitive]) else { return t }
        return re.stringByReplacingMatches(in: t, range: NSRange(t.startIndex..., in: t), withTemplate: "").trimmingCharacters(in: .whitespaces)
    }
}

// MARK: - Serves Kaizen's files from inside the app

@MainActor
final class KaizenFiles: NSObject, WKURLSchemeHandler {
    private let root = Bundle.main.url(forResource: "Web", withExtension: "bundle")
    nonisolated(unsafe) private static let memory: NSCache<NSString, NSData> = { let c = NSCache<NSString, NSData>(); c.totalCostLimit = 24 * 1024 * 1024; return c }()
    private static let routes = [
        "": "index.html", "pages/plan": "plan.html", "pages/me": "me.html", "pages/profile": "calendar.html", "pages/calendar": "calendar.html",
        "pages/my-goals": "goals.html", "pages/journal": "journal.html", "pages/archived-goals": "archive.html",
        "pages/goal": "goal.html", "pages/growth": "calendar.html", "pages/account": "account.html", "pages/feed": "feed.html",
    ]
    private static let types = [
        "html": "text/html; charset=utf-8", "js": "text/javascript; charset=utf-8", "css": "text/css; charset=utf-8",
        "woff2": "font/woff2", "png": "image/png", "svg": "image/svg+xml", "json": "application/json", "webp": "image/webp",
    ]

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url, let root else {
            task.didFailWithError(URLError(.fileDoesNotExist)); return
        }
        let path = url.path.trimmingCharacters(in: CharacterSet(charactersIn: "/"))
        var file = root.appendingPathComponent(Self.routes[path] ?? path).standardizedFileURL
        // Security (Oct 21): never serve anything outside Web.bundle (blocks "../" paths)
        let rootPath = root.standardizedFileURL.path
        if !file.path.hasPrefix(rootPath + "/") || !FileManager.default.fileExists(atPath: file.path) { file = root.appendingPathComponent("index.html") }
        // Oct 22 (speed): shared files are read from disk once, then served from memory
        let isPage = file.pathExtension.lowercased() == "html"
        let cacheKey = file.path as NSString
        var loaded = isPage ? nil : Self.memory.object(forKey: cacheKey) as Data?
        if loaded == nil { loaded = try? Data(contentsOf: file); if let d = loaded, !isPage { Self.memory.setObject(d as NSData, forKey: cacheKey, cost: d.count) } }
        guard let data = loaded else {
            task.didFailWithError(URLError(.fileDoesNotExist)); return
        }
        let type = Self.types[file.pathExtension.lowercased()] ?? "application/octet-stream"
        // Pages always load fresh; shared core files have a content hash in their name, so the web view may keep them
        let cache = isPage ? "no-cache" : (file.path.contains("/core/") ? "max-age=31536000, immutable" : "max-age=3600")
        let headers = ["Content-Type": type, "Content-Length": String(data.count), "Cache-Control": cache]
        if let response = HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: headers) {
            task.didReceive(response)
        }
        task.didReceive(data)
        task.didFinish()
    }

    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
}

// MARK: - To-do reminders (one notification per to-do with a set time, scheduled on the phone)

@MainActor
// MARK: - Reminders you set (Oct 25 r)
// The page (core/kznotify-1025r.js) works out every reminder: when, title, and what's left. This only checks them and
// schedules them. Never more than 50 (iOS keeps 64 per app; timed to-dos use the rest). Debounced: the last message in
// 400 ms wins, so ticking off five things quickly reschedules once.
enum KaizenNotify {
    nonisolated(unsafe) private static var pendingWork: DispatchWorkItem?

    static func sync(_ items: [[String: Any]], on: Bool, ask: Bool, done: @escaping (Bool) -> Void) {
        pendingWork?.cancel()
        let work = DispatchWorkItem { apply(items, on: on, ask: ask, done: done) }
        pendingWork = work
        DispatchQueue.main.asyncAfter(deadline: .now() + (ask ? 0 : 0.4), execute: work)
    }

    private static func clean(_ s: Any?, max: Int) -> String {
        let t = (s as? String ?? "").replacingOccurrences(of: "<", with: "").replacingOccurrences(of: ">", with: "")
        return String(t.prefix(max))
    }

    private static func apply(_ items: [[String: Any]], on: Bool, ask: Bool, done: @escaping (Bool) -> Void) {
        Task { @MainActor in
            let center = UNUserNotificationCenter.current()
            let pending = await center.pendingNotificationRequests()
            center.removePendingNotificationRequests(withIdentifiers: pending.map(\.identifier).filter { $0.hasPrefix("kzn-") })
            guard on else { done(true); return }
            KaizenReminders.disable()   // the old morning/evening reminders step aside: one system, no doubles
            var settings = await center.notificationSettings()
            // Nov 14 i: after a reinstall iOS forgets the permission while your saved reminders come back; ask again
            // instead of silently scheduling nothing
            if settings.authorizationStatus == .notDetermined && (ask || !items.isEmpty) {
                _ = try? await center.requestAuthorization(options: [.alert, .sound, .badge])
                settings = await center.notificationSettings()
            }
            let ok = settings.authorizationStatus == .authorized || settings.authorizationStatus == .provisional
            guard ok else { done(false); return }
            let now = Date().timeIntervalSince1970, horizon = now + 18 * 86400   // Dec 21: room for the day 14 welcome back
            var seen = Set<String>()
            for item in items.prefix(50) {
                guard let rawId = item["id"] as? String, rawId.hasPrefix("kzn-"), rawId.count <= 40,
                      rawId.allSatisfy({ $0.isLetter || $0.isNumber || $0 == "-" }), !seen.contains(rawId),
                      let atMs = (item["at"] as? NSNumber)?.doubleValue else { continue }
                let at = atMs / 1000
                guard at > now + 1, at < horizon else { continue }
                seen.insert(rawId)
                let content = UNMutableNotificationContent()
                content.title = clean(item["title"], max: 80)
                content.body = clean(item["body"], max: 240)
                if content.title.isEmpty { content.title = "Kaizen" }
                content.sound = .default
                content.threadIdentifier = "kz-today"
                if (item["open"] as? String) == "tonight" { content.userInfo = ["open": "tonight"] }   // Dec 4: tapping it opens tonight's question
                let comps = Calendar.current.dateComponents([.year, .month, .day, .hour, .minute], from: Date(timeIntervalSince1970: at))
                let trigger = UNCalendarNotificationTrigger(dateMatching: comps, repeats: false)
                try? await center.add(UNNotificationRequest(identifier: rawId, content: content, trigger: trigger))
            }
            done(true)
        }
    }
}

extension KaizenNotify {
    /// Tells the page what iOS really has: permission and how many Kaizen reminders are waiting.
    static func report(to webView: WKWebView?) {
        guard let webView else { return }
        Task { @MainActor in
            let center = UNUserNotificationCenter.current()
            let settings = await center.notificationSettings()
            let pending = await center.pendingNotificationRequests()
            let ours = pending.filter { $0.identifier.hasPrefix("kzn-") || $0.identifier.hasPrefix("kzt-") }
            let next = ours.compactMap { ($0.trigger as? UNCalendarNotificationTrigger)?.nextTriggerDate() ?? ($0.trigger as? UNTimeIntervalNotificationTrigger)?.nextTriggerDate() }.min()
            let auth: String
            switch settings.authorizationStatus {
            case .authorized, .provisional, .ephemeral: auth = "on"
            case .denied: auth = "denied"
            case .notDetermined: auth = "unknown"
            @unknown default: auth = "on"
            }
            let nextMs = next.map { String(Int($0.timeIntervalSince1970 * 1000)) } ?? "0"
            let js = "window.__kzNotifyStatus={auth:'\(auth)',pending:\(ours.count),next:\(nextMs)};document.dispatchEvent(new CustomEvent('kz:nstatus'));0"
            webView.kzRun(js)
        }
    }

    /// One test reminder in 5 seconds, so you can see that reminders reach this phone.
    static func test(done: @escaping () -> Void) {
        Task { @MainActor in
            let center = UNUserNotificationCenter.current()
            var settings = await center.notificationSettings()
            if settings.authorizationStatus == .notDetermined {
                _ = try? await center.requestAuthorization(options: [.alert, .sound, .badge])
                settings = await center.notificationSettings()
            }
            let content = UNMutableNotificationContent()
            content.title = "Kaizen"
            content.body = "Reminders are working on this phone."
            content.sound = .default
            let trigger = UNTimeIntervalNotificationTrigger(timeInterval: 5, repeats: false)
            try? await center.add(UNNotificationRequest(identifier: "kzx-test", content: content, trigger: trigger))
            done()
        }
    }
}

enum KaizenTodoReminders {
    static func sync(_ items: [[String: Any]], ask: Bool, keepTimer: Bool = false, done: @escaping (Bool) -> Void) {
        Task { @MainActor in
            let center = UNUserNotificationCenter.current()
            var settings = await center.notificationSettings()
            if settings.authorizationStatus == .notDetermined && !items.isEmpty {
                _ = try? await center.requestAuthorization(options: [.alert, .sound, .badge])
                settings = await center.notificationSettings()
            }
            let ok = settings.authorizationStatus == .authorized || settings.authorizationStatus == .provisional
            let pending = await center.pendingNotificationRequests()
            center.removePendingNotificationRequests(withIdentifiers: pending.map(\.identifier).filter { $0.hasPrefix("kzt-") && !(keepTimer && $0 == "kzt-timer") })
            if ok {
                let now = Date().timeIntervalSince1970
                for item in items.prefix(60) {
                    guard let id = item["id"] as? String, let at = (item["at"] as? NSNumber)?.doubleValue else { continue }
                    let seconds = at / 1000 - now
                    if seconds < 1 { continue }
                    let content = UNMutableNotificationContent()
                    content.title = item["title"] as? String ?? "To-do"
                    content.body = item["body"] as? String ?? ""
                    // Oct 30: the timer's "Buzz only" sends sound: false, so its notification arrives silently
                    content.sound = (item["sound"] as? Bool) == false ? nil : .default
                    let trigger = UNTimeIntervalNotificationTrigger(timeInterval: seconds, repeats: false)
                    try? await center.add(UNNotificationRequest(identifier: "kzt-\(id)", content: content, trigger: trigger))
                }
            }
            done(ok)
        }
    }
}


// Oct 22: WebKit puts a ^ v ✓ form bar above the keyboard. Native apps don't have one, so it's removed:
// the web view's content view gets a tiny subclass whose inputAccessoryView is nil. (Return or tapping outside closes the keyboard.)
private final class KaizenNoBarImp: NSObject {
    @objc var inputAccessoryView: AnyObject? { nil }
}

@MainActor
enum KaizenNoKeyboardBar {
    static func apply(to web: WKWebView) {
        guard let content = web.scrollView.subviews.first(where: { String(describing: type(of: $0)).hasPrefix("WKContent") }) else { return }
        let base: AnyClass = type(of: content)
        let name = "\(NSStringFromClass(base))_KaizenNoBar"
        var cls: AnyClass? = NSClassFromString(name)
        if cls == nil, let made = objc_allocateClassPair(base, name, 0),
           let m = class_getInstanceMethod(KaizenNoBarImp.self, #selector(getter: KaizenNoBarImp.inputAccessoryView)) {
            class_addMethod(made, #selector(getter: UIResponder.inputAccessoryView), method_getImplementation(m), method_getTypeEncoding(m))
            objc_registerClassPair(made)
            cls = made
        }
        if let cls { object_setClass(content, cls) }
    }
}

/// Dec 11 · Friends: Sign in with Apple. Apple's own sheet; we only ask for the name (never the email). A random nonce goes to
/// Apple hashed (SHA-256) and to Supabase raw, so a stolen token can't be replayed. The result goes back to the page that asked.
@MainActor
final class KaizenApple: NSObject, ASAuthorizationControllerDelegate, ASAuthorizationControllerPresentationContextProviding {
    static let shared = KaizenApple()
    private weak var web: WKWebView?
    private var rawNonce = ""
    private var controller: ASAuthorizationController?

    func start(from web: WKWebView) {
        self.web = web
        rawNonce = Self.randomNonce()
        let req = ASAuthorizationAppleIDProvider().createRequest()
        req.requestedScopes = [.fullName]
        req.nonce = Self.sha256(rawNonce)
        let c = ASAuthorizationController(authorizationRequests: [req])
        c.delegate = self
        c.presentationContextProvider = self
        controller = c
        c.performRequests()
    }

    func presentationAnchor(for controller: ASAuthorizationController) -> ASPresentationAnchor {
        web?.window ?? UIApplication.shared.connectedScenes.compactMap { ($0 as? UIWindowScene)?.keyWindow }.first ?? ASPresentationAnchor()
    }

    func authorizationController(controller: ASAuthorizationController, didCompleteWithAuthorization authorization: ASAuthorization) {
        guard let cred = authorization.credential as? ASAuthorizationAppleIDCredential,
              let tokenData = cred.identityToken, let token = String(data: tokenData, encoding: .utf8) else {
            send(["error": "no_token", "message": "Apple didn't send a sign-in token."]); return
        }
        var out: [String: Any] = ["user": cred.user, "idToken": token, "rawNonce": rawNonce]
        // Dec 13: Apple's one-time code, so the server can get a token it can revoke when the account is deleted
        if let cd = cred.authorizationCode, let code = String(data: cd, encoding: .utf8) { out["authCode"] = code }
        if let g = cred.fullName?.givenName { out["givenName"] = g }
        if let f = cred.fullName?.familyName { out["familyName"] = f }
        send(out)
    }

    func authorizationController(controller: ASAuthorizationController, didCompleteWithError error: Error) {
        let code = (error as? ASAuthorizationError)?.code
        send(["error": code == .canceled ? "canceled" : "failed", "message": error.localizedDescription])
    }

    private func send(_ obj: [String: Any]) {
        controller = nil
        guard let web, let data = try? JSONSerialization.data(withJSONObject: obj), let json = String(data: data, encoding: .utf8) else { return }
        web.evaluateJavaScript("window.KZ&&KZ.appleResult&&KZ.appleResult(\(json));0", completionHandler: nil)
    }

    private static func randomNonce(_ length: Int = 32) -> String {
        let chars = Array("0123456789ABCDEFGHIJKLMNOPQRSTUVXYZabcdefghijklmnopqrstuvwxyz-._")
        var bytes = [UInt8](repeating: 0, count: length)
        if SecRandomCopyBytes(kSecRandomDefault, length, &bytes) != errSecSuccess { return UUID().uuidString + UUID().uuidString }
        return String(bytes.map { chars[Int($0) % chars.count] })
    }

    private static func sha256(_ s: String) -> String {
        SHA256.hash(data: Data(s.utf8)).map { String(format: "%02x", $0) }.joined()
    }
}

/// Dec 11 · Friends: "Invite a friend". Dec 12: opens a new iMessage with your username filled in; you choose who in its To: field.
/// A phone that can't text gets the share sheet instead. (The contact picker below is no longer used.)
@MainActor
final class KaizenInvite: NSObject, @preconcurrency CNContactPickerDelegate, @preconcurrency MFMessageComposeViewControllerDelegate {
    static let shared = KaizenInvite()
    private var text = ""
    private func top() -> UIViewController? {
        var vc = UIApplication.shared.connectedScenes.compactMap { ($0 as? UIWindowScene)?.keyWindow }.first?.rootViewController
        while let p = vc?.presentedViewController { vc = p }
        return vc
    }
    func start(text: String) {
        self.text = text
        // Dec 12 · the founder: open a new iMessage straight away (empty "To:" at the top, your username already typed),
        // not the Contacts list first. You pick the person in Messages' own To: field.
        compose(to: nil)
    }
    func contactPicker(_ picker: CNContactPickerViewController, didSelect contact: CNContact) {
        let phone = contact.phoneNumbers.first?.value.stringValue
        picker.dismiss(animated: true) { [weak self] in self?.compose(to: phone) }
    }
    private func compose(to phone: String?) {
        if MFMessageComposeViewController.canSendText() {
            let m = MFMessageComposeViewController()
            m.messageComposeDelegate = self
            if let phone { m.recipients = [phone] }
            m.body = text
            top()?.present(m, animated: true)
        } else {
            let share = UIActivityViewController(activityItems: [text], applicationActivities: nil)
            top()?.present(share, animated: true)
        }
    }
    func messageComposeViewController(_ controller: MFMessageComposeViewController, didFinishWith result: MessageComposeResult) {
        controller.dismiss(animated: true)
    }
}

/// Dec 11: run a bit of page script from anywhere, including inside a Task (calling the completion-handler version of
/// evaluateJavaScript inside async code makes Xcode warn). `then` runs once the page has run it.
extension WKWebView {
    func kzRun(_ js: String, then: (() -> Void)? = nil) {
        evaluateJavaScript(js) { _, _ in then?() }
    }
}


/// Dec 13 · the founder: "Scan a code" on Add friends. Apple's own scanner (VisionKit), QR codes only. The first Kaizen
/// invite it sees closes the camera and hands the link to the page, which opens that person's profile.
@MainActor
final class KaizenScan: NSObject, DataScannerViewControllerDelegate {
    static let shared = KaizenScan()
    private weak var web: WKWebView?
    private weak var scanner: DataScannerViewController?
    private var done = false
    private func top() -> UIViewController? {
        var vc = UIApplication.shared.connectedScenes.compactMap { ($0 as? UIWindowScene)?.keyWindow }.first?.rootViewController
        while let p = vc?.presentedViewController { vc = p }
        return vc
    }
    func start(from wv: WKWebView) {
        web = wv; done = false
        guard DataScannerViewController.isSupported, DataScannerViewController.isAvailable else {
            wv.evaluateJavaScript("window.KZFR&&KZFR.fd&&KZFR.fd.toast&&KZFR.fd.toast('Use the Camera app to scan their code');0", completionHandler: nil); return
        }
        let vc = DataScannerViewController(recognizedDataTypes: [.barcode(symbologies: [.qr])], qualityLevel: .balanced,
                                           recognizesMultipleItems: false, isHighFrameRateTrackingEnabled: false, isHighlightingEnabled: true)
        vc.delegate = self
        let nav = UINavigationController(rootViewController: vc)
        vc.navigationItem.title = "Scan a friend's code"
        vc.navigationItem.rightBarButtonItem = UIBarButtonItem(systemItem: .close, primaryAction: UIAction { [weak nav] _ in nav?.dismiss(animated: true) })
        nav.overrideUserInterfaceStyle = .dark
        scanner = vc
        top()?.present(nav, animated: true) { try? vc.startScanning() }
    }
    private func found(_ items: [RecognizedItem]) {
        guard !done else { return }
        for item in items {
            guard case .barcode(let b) = item, let s = b.payloadStringValue, let url = URL(string: s), KaizenTabs.inviteUser(url) != nil else { continue }
            done = true
            UINotificationFeedbackGenerator().notificationOccurred(.success)
            scanner?.stopScanning()
            let js = "window.KZFR&&KZFR.scanned&&KZFR.scanned(" + (String(data: (try? JSONSerialization.data(withJSONObject: [s], options: [])) ?? Data(), encoding: .utf8).map { String($0.dropFirst().dropLast()) } ?? "''") + ");0"
            scanner?.navigationController?.dismiss(animated: true) { [weak self] in self?.web?.evaluateJavaScript(js, completionHandler: nil) }
            return
        }
    }
    func dataScanner(_ dataScanner: DataScannerViewController, didAdd addedItems: [RecognizedItem], allItems: [RecognizedItem]) { found(addedItems) }
    func dataScanner(_ dataScanner: DataScannerViewController, didTapOn item: RecognizedItem) { found([item]) }
}


/// Dec 13 · the founder: "the quick note microphone isn't working". The app keeps its sound "ambient" (music keeps playing),
/// and an ambient app can't record, so WebKit's dictation went silent. Now Kaizen does it with Apple's speech recognizer:
/// for the length of the dictation the phone switches to recording, then straight back to ambient.
/// Speech is recognized on the iPhone when it supports that, and nothing is recorded or kept.
@MainActor
final class KaizenDictate {
    static let shared = KaizenDictate()
    private let engine = AVAudioEngine()
    private let box = KaizenReqBox()
    private var task: SFSpeechRecognitionTask?
    private weak var web: WKWebView?
    private var live = false
    private var stopping = false
    private var gen = 0
    private var lastText = ""
    private var hints: [String] = []
    private var roundAt = Date.distantPast
    private var quickFails = 0
    private var ear: AnyObject?   // KaizenEar, iOS 26 and newer

    /// The page's SpeechRecognition, backed by this class (same calls the pages already make).
    nonisolated static let script = """
    (function(){ var H=window.webkit&&window.webkit.messageHandlers&&window.webkit.messageHandlers.kaizen; if(!H) return;
      var cur=null;
      function SR(){ this.continuous=false; this.interimResults=false; this.lang='en-US'; this.onresult=null; this.onend=null; this.onerror=null; this.onstart=null; }
      SR.prototype.start=function(){ if(cur&&cur!==this){ try{cur._end()}catch(e){} } cur=this; this._done=false; var W=[]; try{W=window.KZhints?window.KZhints():[]}catch(e){} H.postMessage({type:'srStart',lang:this.lang||'en-US',words:W}); };
      SR.prototype.stop=function(){ if(cur===this) H.postMessage({type:'srStop'}); };
      SR.prototype.abort=SR.prototype.stop;
      SR.prototype._end=function(){ if(this._done) return; this._done=true; if(cur===this) cur=null; try{ this.onend&&this.onend({}); }catch(e){} };
      window.__kzsr=function(d){ var r=cur; if(!r) return;
        if(d.t==='result'){ r.__exact=!!d.x; var res=[{transcript:d.text,confidence:1}]; res.isFinal=!!d.final; try{ r.onresult&&r.onresult({resultIndex:0,results:[res]}); }catch(e){} }
        else if(d.t==='error'){ try{ r.onerror&&r.onerror({error:d.e}); }catch(e){} r._end(); }
        else if(d.t==='end'){ r._end(); }
        else if(d.t==='start'){ try{ r.onstart&&r.onstart({}); }catch(e){} } };
      window.SpeechRecognition=SR; window.webkitSpeechRecognition=SR;
    })();
    """

    func start(_ wv: WKWebView, lang: String, words: [String] = []) {
        // Dec 22: the same page has already ended its old round itself; only another page still needs to hear it
        if live { finish(cancel: true, tell: web !== wv) }
        web = wv; hints = Array(words.prefix(100))
        KaizenPolish.warm()
        SFSpeechRecognizer.requestAuthorization { st in
            Task { @MainActor in
                guard st == .authorized else { KaizenDictate.shared.emit(["t": "error", "e": "not-allowed"]); return }
                AVAudioApplication.requestRecordPermission { ok in
                    Task { @MainActor in if ok { KaizenDictate.shared.begin(lang) } else { KaizenDictate.shared.emit(["t": "error", "e": "not-allowed"]) } }
                }
            }
        }
    }

    /// Dec 22 · the founder ("it still deletes stuff when I pause", "it's typing the wrong things"): on iOS 26 and newer the words come from
    /// Apple's new speech engine (KaizenEar), which hears better and marks each part as final by itself. Older iPhones, and the first
    /// time while Apple's speech files download, use the older recognizer below.
    private func begin(_ lang: String) {
        gen += 1; let g = gen; stopping = false
        if #available(iOS 26.0, *) {
            Task { @MainActor in
                if let loc = await KaizenEar.ready(lang), g == self.gen, await self.beginEar(loc, g) { return }
                if g == self.gen { self.beginOld(lang, g) }
            }
        } else { beginOld(lang, g) }
    }

    /// The phone's own microphone, cleaned up for speech. AirPods stay for sound only: their microphone is much lower quality.
    private func openMic() -> AVAudioFormat? {
        let s = AVAudioSession.sharedInstance()
        do {
            try s.setCategory(.playAndRecord, mode: .default, options: [.duckOthers, .defaultToSpeaker, .allowBluetoothA2DP])
            try s.setActive(true, options: .notifyOthersOnDeactivation)
        } catch { return nil }
        let fmt = engine.inputNode.outputFormat(forBus: 0)
        return fmt.sampleRate > 0 && fmt.channelCount > 0 ? fmt : nil
    }
    private func runMic() -> Bool {
        engine.prepare()
        do { try engine.start(); return true } catch { engine.inputNode.removeTap(onBus: 0); return false }
    }
    private func noMic() { restoreSession(); emit(["t": "error", "e": "audio-capture"]) }

    @available(iOS 26.0, *)
    private func beginEar(_ loc: Locale, _ g: Int) async -> Bool {
        let e = KaizenEar()
        guard let feed = await e.prepare(loc, hints: hints), g == gen else { return false }
        guard let fmt = openMic() else { noMic(); return true }
        engine.inputNode.removeTap(onBus: 0)
        engine.inputNode.installTap(onBus: 0, bufferSize: 2048, format: fmt) { buf, _ in feed.take(buf) }
        guard runMic() else { noMic(); return true }
        live = true; ear = e; emit(["t": "start"])
        e.listen(heard: { [weak self] text, fin in
            guard let self, g == self.gen else { return }
            self.emit(["t": "result", "text": text, "final": fin, "x": true])
        }, ended: { [weak self] in
            guard let self, g == self.gen else { return }
            self.finish(cancel: false, tell: true)
        })
        return true
    }

    private func beginOld(_ lang: String, _ g: Int) {
        guard let rec = SFSpeechRecognizer(locale: Locale(identifier: lang)) ?? SFSpeechRecognizer(), rec.isAvailable else {
            emit(["t": "error", "e": "service-not-allowed"]); return
        }
        guard let fmt = openMic() else { noMic(); return }
        let box = self.box
        engine.inputNode.removeTap(onBus: 0)
        engine.inputNode.installTap(onBus: 0, bufferSize: 1024, format: fmt) { buf, _ in box.append(buf) }
        round(rec, g)
        guard runMic() else { task?.cancel(); noMic(); return }
        live = true; quickFails = 0
        emit(["t": "start"])
    }

    /// One stretch of listening. The recognizer ends by itself after a pause: a new stretch starts at once and the microphone never
    /// closes in between, so nothing you say during the switch is lost.
    private func round(_ rec: SFSpeechRecognizer, _ g: Int) {
        let r = SFSpeechAudioBufferRecognitionRequest()
        r.shouldReportPartialResults = true
        r.addsPunctuation = true
        r.taskHint = .dictation
        r.contextualStrings = hints
        if rec.supportsOnDeviceRecognition { r.requiresOnDeviceRecognition = true }
        box.set(r); lastText = ""; roundAt = Date()
        task = rec.recognitionTask(with: r) { res, err in
            let text = res?.bestTranscription.formattedString, bad = err != nil, fin = res?.isFinal ?? false
            let cut = res?.speechRecognitionMetadata != nil   // Apple's sign that a sentence is closed, its next text may start over
            Task { @MainActor in
                let me = KaizenDictate.shared
                guard g == me.gen, me.box.isCurrent(r) else { return }
                if let text, !text.isEmpty {
                    me.lastText = (fin || bad || cut) ? "" : text
                    me.emit(["t": "result", "text": text, "final": fin || bad || cut])
                } else if (fin || bad) && !me.lastText.isEmpty {
                    me.emit(["t": "result", "text": me.lastText, "final": true]); me.lastText = ""
                }
                guard fin || bad else { return }
                if me.stopping || !me.live { me.finish(cancel: false, tell: true); return }
                me.quickFails = Date().timeIntervalSince(me.roundAt) < 0.5 ? me.quickFails + 1 : 0
                if me.quickFails > 4 { me.finish(cancel: false, tell: true) } else { me.round(rec, g) }
            }
        }
    }

    /// Done pressed: stop listening, let Apple send the last words, then end (at most 1.5 s later, 2.5 s with the new engine).
    func stop() {
        guard live else { gen += 1; emit(["t": "end"]); return }
        stopping = true
        stopAudio(); box.end()
        var wait: UInt64 = 1_500_000_000
        if #available(iOS 26.0, *), let e = ear as? KaizenEar { e.finish(); wait = 2_500_000_000 }
        let g = gen
        Task { @MainActor in
            try? await Task.sleep(nanoseconds: wait)
            let me = KaizenDictate.shared
            guard me.live, g == me.gen else { return }
            me.finish(cancel: true, tell: true)
        }
    }

    private func finish(cancel: Bool, tell: Bool) {
        let was = live
        live = false; stopping = false; gen += 1
        stopAudio()
        if cancel { task?.cancel() }
        if #available(iOS 26.0, *), let e = ear as? KaizenEar { e.drop() }
        task = nil; ear = nil; box.set(nil)
        restoreSession()
        if tell && was { emit(["t": "end"]) }
    }

    private func stopAudio() {
        if engine.isRunning { engine.stop() }
        engine.inputNode.removeTap(onBus: 0)
    }

    /// Back to "ambient": the app's sounds mix with music again and follow the silent switch.
    private func restoreSession() {
        let s = AVAudioSession.sharedInstance()
        try? s.setActive(false, options: .notifyOthersOnDeactivation)
        try? s.setCategory(.ambient, mode: .default, options: [.mixWithOthers])
    }

    private func emit(_ d: [String: Any]) {
        guard let data = try? JSONSerialization.data(withJSONObject: d, options: []), let json = String(data: data, encoding: .utf8) else { return }
        web?.evaluateJavaScript("window.__kzsr&&window.__kzsr(\(json));0", completionHandler: nil)
    }
}


/// The request the microphone is feeding right now. The sound arrives on its own thread, so changes are locked.
final class KaizenReqBox: @unchecked Sendable {
    private let lock = NSLock()
    private var r: SFSpeechAudioBufferRecognitionRequest?
    func set(_ n: SFSpeechAudioBufferRecognitionRequest?) { lock.lock(); let old = r; r = n; lock.unlock(); if n != nil { old?.endAudio() } }
    func append(_ b: AVAudioPCMBuffer) { lock.lock(); r?.append(b); lock.unlock() }
    func end() { lock.lock(); r?.endAudio(); lock.unlock() }
    func isCurrent(_ x: SFSpeechAudioBufferRecognitionRequest) -> Bool { lock.lock(); defer { lock.unlock() }; return r === x }
}

// KAIZEN-EAR-BEGIN (ci/ear.sh tests this part with real speech on a Mac)
/// Turns the microphone's sound into the format Apple's speech engine wants.
@available(iOS 26.0, macOS 26.0, *)
final class KaizenPCM: @unchecked Sendable {
    private let out: AVAudioFormat
    private let cont: AsyncStream<AnalyzerInput>.Continuation
    private var conv: AVAudioConverter?
    init(_ out: AVAudioFormat, _ cont: AsyncStream<AnalyzerInput>.Continuation) { self.out = out; self.cont = cont }
    func take(_ b: AVAudioPCMBuffer) {
        if conv == nil || conv?.inputFormat != b.format { conv = AVAudioConverter(from: b.format, to: out); conv?.primeMethod = .none }
        guard let conv else { return }
        let cap = AVAudioFrameCount((Double(b.frameLength) * out.sampleRate / b.format.sampleRate).rounded(.up)) + 32
        guard let o = AVAudioPCMBuffer(pcmFormat: out, frameCapacity: cap) else { return }
        var given = false, err: NSError?
        let st = conv.convert(to: o, error: &err) { _, s in
            if given { s.pointee = .noDataNow; return nil }
            given = true; s.pointee = .haveData; return b
        }
        if st != .error && o.frameLength > 0 { cont.yield(AnalyzerInput(buffer: o)) }
    }
}

/// Apple's newer speech engine (iOS 26). It runs on the iPhone, is made for long dictation, and says itself which words are final.
@available(iOS 26.0, macOS 26.0, *)
@MainActor
final class KaizenEar {
    private var analyzer: SpeechAnalyzer?
    private var talk: SpeechTranscriber?
    private var cont: AsyncStream<AnalyzerInput>.Continuation?
    private var reader: Task<Void, Never>?

    private static func make(_ loc: Locale) -> SpeechTranscriber {
        SpeechTranscriber(locale: loc, transcriptionOptions: [], reportingOptions: [.volatileResults], attributeOptions: [])
    }
    /// The language to use, or nil when this iPhone can't yet. In that case Apple's speech files start downloading for next time.
    static func ready(_ lang: String, wait: Bool = false) async -> Locale? {
        guard SpeechTranscriber.isAvailable, let loc = await SpeechTranscriber.supportedLocale(equivalentTo: Locale(identifier: lang)) else { return nil }
        let t = make(loc)
        if await AssetInventory.status(forModules: [t]) == .installed { return loc }
        guard let r = try? await AssetInventory.assetInstallationRequest(supporting: [t]) else { return nil }
        if wait { try? await r.downloadAndInstall(); return loc }
        Task { try? await r.downloadAndInstall() }
        return nil
    }
    func prepare(_ loc: Locale, hints: [String]) async -> KaizenPCM? {
        let t = Self.make(loc), a = SpeechAnalyzer(modules: [t])
        guard let fmt = await SpeechAnalyzer.bestAvailableAudioFormat(compatibleWith: [t]) else { return nil }
        if !hints.isEmpty { let c = AnalysisContext(); c.contextualStrings[.general] = hints; try? await a.setContext(c) }
        let (stream, cont) = AsyncStream<AnalyzerInput>.makeStream()
        do { try await a.start(inputSequence: stream) } catch { return nil }
        analyzer = a; talk = t; self.cont = cont
        return KaizenPCM(fmt, cont)
    }
    func listen(heard: @escaping @MainActor (String, Bool) -> Void, ended: @escaping @MainActor () -> Void) {
        guard let talk else { ended(); return }
        reader = Task { @MainActor in
            do { for try await r in talk.results { heard(String(r.text.characters), r.isFinal) } } catch {}
            if !Task.isCancelled { ended() }
        }
    }
    func finish() { cont?.finish(); let a = analyzer; Task { try? await a?.finalizeAndFinishThroughEndOfInput() } }
    func drop() { reader?.cancel(); cont?.finish(); let a = analyzer; Task { await a?.cancelAndFinishNow() }; analyzer = nil; talk = nil; cont = nil }
}
// KAIZEN-EAR-END

/// Dec 15 · the founder: cleans up dictation the way Wispr Flow does. Runs on the phone with Apple's own model (iPhone 15 Pro and
/// newer with Apple Intelligence on). Nothing leaves the phone. On other phones it returns nil and the text stays as heard.
enum KaizenPolish {
    static let rules = """
    You clean up text someone dictated into a notes app. Fix punctuation, capital letters and sentence breaks. \
    Remove filler words like um, uh, you know and like when it is used as filler, and remove false starts and words said twice. \
    Fix words the speech recognizer clearly got wrong. Keep the speaker's own words, meaning, tone and first person voice. \
    Never add ideas, answer questions, summarize, or comment. Reply with only the cleaned text.
    """
    /// Dec 22 · the founder: Quick note writes what you say the way Wispr Flow does, lists included.
    static let noteRules = """
    You turn speech into a clean written note. Reply with only the note. \
    Fix punctuation, capital letters and words the recognizer clearly got wrong. Remove fillers like um, uh and you know, false starts and words said twice. \
    If the speaker corrects themselves (actually, no wait, scratch that, never mind), keep only the final version. "Coffee at 2 actually 3" becomes "Coffee at 3." \
    If the speaker lists things, says bullet point, or gives several short separate items or tasks, put each one on its own line starting with "\u{2022} ". \
    If they count (one, two, three or first, second, third), use "1. ", "2. ", "3. " instead. Leave out the spoken words that only mark the list. \
    If they are telling a story or thinking out loud, keep normal sentences and start a new paragraph when the topic changes. \
    Keep the speaker's own words, meaning, tone and first person voice. Never add ideas, answer questions, summarize, or comment.
    """
    /// Loads the model while you talk, so the cleanup is quicker.
    static func warm() {
        #if canImport(FoundationModels)
        if #available(iOS 26.0, *), case .available = SystemLanguageModel.default.availability { LanguageModelSession(instructions: noteRules).prewarm() }
        #endif
    }
    static func run(_ text: String, note: Bool = false) async -> String? {
        #if canImport(FoundationModels)
        if #available(iOS 26.0, *) {
            guard case .available = SystemLanguageModel.default.availability else { return nil }
            let session = LanguageModelSession(instructions: note ? noteRules : rules)
            guard let r = try? await session.respond(to: text) else { return nil }
            let out = r.content.trimmingCharacters(in: .whitespacesAndNewlines)
            // a guard against the model rewriting too much: close to the same length, or keep what was said
            let ratio = Double(out.count) / Double(max(1, text.count))
            return out.isEmpty || ratio < (note ? 0.35 : 0.55) || ratio > 1.35 ? nil : out
        }
        #endif
        return nil
    }
}
