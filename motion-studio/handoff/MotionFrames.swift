import SwiftUI

struct MotionFrames: View {
    @Environment(\.accessibilityReduceMotion) private var reduced
    @State private var frame = 0
    let label: String
    let eventID: String
    private let last = __LAST__
    private let duration = __MS__.0

    var body: some View {
        let index = reduced ? last : frame
        Group {
            if let url = Bundle.main.url(forResource: "f\(index)", withExtension: "png", subdirectory: "frames"),
               let image = UIImage(contentsOfFile: url.path) {
                Image(uiImage: image).resizable().scaledToFit().accessibilityLabel(Text(label))
            } else { Text(label) }
        }
        .task(id: eventID + String(reduced)) {
            if reduced { return }
            let start = ProcessInfo.processInfo.systemUptime
            while !Task.isCancelled {
                let elapsed = (ProcessInfo.processInfo.systemUptime - start) * 1000
                frame = min(last, Int(elapsed / duration * Double(last)))
                if frame == last { return }
                try? await Task.sleep(nanoseconds: 16_666_667)
            }
        }
    }
}
