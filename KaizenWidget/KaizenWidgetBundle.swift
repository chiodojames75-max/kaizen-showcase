//
//  KaizenWidgetBundle.swift
//  KaizenWidget
//

import WidgetKit
import SwiftUI

@main
struct KaizenWidgetBundle: WidgetBundle {
    var body: some Widget {
        KaizenWidget()
        KZTodayWidget()
        KZTodosWidget()
        KZListWidgets().body
        KZNoteWidget()
        KZJournalWidget()
        KZStreakWidget()
        KZWhoWidget()
        KZNextWidget()
        KZQuoteWidget()
    }
}

/// Swift takes ten widgets in one list, so these two have their own.
struct KZListWidgets: WidgetBundle {
    var body: some Widget {
        KZGoalsWidget()
        KZHabitsWidget()
    }
}
