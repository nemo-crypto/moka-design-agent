import androidx.compose.animation.core.*
import androidx.compose.foundation.Image
import androidx.compose.runtime.*
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource

@Composable
fun MotionFrames(eventId: String, label: String, reduced: Boolean) {
    val last = __LAST__
    val progress = remember(eventId) { Animatable(0f) }
    LaunchedEffect(eventId, reduced) {
        if (reduced) progress.snapTo(1f)
        else progress.animateTo(1f, tween(__MS__, easing = LinearEasing))
    }
    val index = if (reduced) last else (last * progress.value).toInt()
    val context = LocalContext.current
    val res = remember(index, context) {
        context.resources.getIdentifier("f$index", "drawable", context.packageName)
    }
    if (res != 0) Image(painterResource(res), contentDescription = label)
}
