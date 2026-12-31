import 'package:flutter/widgets.dart';

class MotionFrames extends StatelessWidget {
  const MotionFrames({super.key, required this.eventId, required this.label});
  final String eventId;
  final String label;
  @override
  Widget build(BuildContext context) {
    const last = __LAST__;
    final reduced = MediaQuery.disableAnimationsOf(context);
    return TweenAnimationBuilder<double>(
      key: ValueKey(eventId),
      tween: Tween(begin: 0.0, end: 1.0),
      duration: const Duration(milliseconds: __MS__),
      builder: (_, progress, child) {
        final i = reduced ? last : (progress * last).floor();
        return Image.asset('frames/f$i.png', semanticLabel: label, gaplessPlayback: true,
            errorBuilder: (_, error, stack) => Text(label));
      },
    );
  }
}
