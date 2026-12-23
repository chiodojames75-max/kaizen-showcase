import SwiftUI
import UIKit
import AppIntents

// Dec 12 · the founder: friend requests as phone notifications. Apple hands the phone's push address to the app delegate;
// KaizenPush (ContentView.swift) passes it to the Friends page, which saves it on the server.
final class KZAppDelegate: NSObject, UIApplicationDelegate {
    func application(_ application: UIApplication, didRegisterForRemoteNotificationsWithDeviceToken deviceToken: Data) {
        KaizenPush.received(deviceToken.map { String(format: "%02x", $0) }.joined())
    }
    func application(_ application: UIApplication, didFailToRegisterForRemoteNotificationsWithError error: Error) {}
}

@main
struct KaizenApp: App {
    @UIApplicationDelegateAdaptor(KZAppDelegate.self) var appDelegate
    @Environment(\.scenePhase) private var phase
    var body: some Scene {
        WindowGroup {
            ContentView()
                // Dec 13 · friend invite links (kaizengrow.app/add/?u=name and kaizengrow://add?u=name) open Feed on that person
                .onOpenURL { url in KaizenTabs.handle(url) }
                .onContinueUserActivity(NSUserActivityTypeBrowsingWeb) { act in if let url = act.webpageURL { KaizenTabs.handle(url) } }
        }
        .onChange(of: phase) { _, p in if p == .active { KaizenSiri.deliver(); KaizenTabs.current?.widgetDeliver() } }   // Dec 13 · to-dos Siri took while Kaizen was closed
    }
}


// Dec 13 · the founder: "Hey Siri, add a to-do in Kaizen." Siri asks "What's the to-do?", then it goes on Today.
// The phone keeps what Siri heard (UserDefaults) until Today is open and has added it, so nothing is lost if Kaizen was closed.
struct KZAddTodoIntent: AppIntent {
    static var title: LocalizedStringResource = "Add a to-do"
    static var description = IntentDescription("Adds a to-do to Today in Kaizen.")
    static var openAppWhenRun: Bool = false
    @Parameter(title: "To-do", requestValueDialog: "What's the to-do?")
    var text: String
    static var parameterSummary: some ParameterSummary { Summary("Add \(\.$text) to Kaizen") }
    @MainActor
    func perform() async throws -> some IntentResult & ProvidesDialog {
        let t = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !t.isEmpty else { return .result(dialog: "I didn't catch a to-do.") }
        KaizenSiri.enqueue(String(t.prefix(90)))
        return .result(dialog: "Added \(t) to Kaizen.")
    }
}

struct KZShortcuts: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        AppShortcut(intent: KZAddTodoIntent(),
                    phrases: ["Add a to-do in \(.applicationName)",
                              "Add a to-do to \(.applicationName)",
                              "Add a todo in \(.applicationName)",
                              "New \(.applicationName) to-do",
                              "Add to my \(.applicationName) list"],
                    shortTitle: "Add a to-do",
                    systemImageName: "checklist")
    }
}

@MainActor
enum KaizenSiri {
    static let key = "kzSiriTodos"
    static func enqueue(_ t: String) {
        var a = UserDefaults.standard.stringArray(forKey: key) ?? []
        a.append(t)
        UserDefaults.standard.set(Array(a.suffix(30)), forKey: key)
        deliver()
    }
    static func deliver() {
        let a = UserDefaults.standard.stringArray(forKey: key) ?? []
        guard !a.isEmpty, let tabs = KaizenTabs.current else { return }
        tabs.siriDeliver(a)
    }
    /// Today said it added these, so forget them (anything Siri added meanwhile stays queued).
    static func delivered(_ a: [String]) {
        var cur = UserDefaults.standard.stringArray(forKey: key) ?? []
        if cur.starts(with: a) { cur.removeFirst(a.count) } else { cur.removeAll { a.contains($0) } }
        UserDefaults.standard.set(cur, forKey: key)
    }
}
