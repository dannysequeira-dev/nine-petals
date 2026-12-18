// Nine Petals — a tiny native terminal experience. No network, no dependencies.
use std::{
    env,
    fs,
    io::{self, IsTerminal, Write},
    path::PathBuf,
    process::ExitCode,
    thread,
    time::Duration,
};

const HELP: &str = "Nine Petals — Hello, Beautiful\n\nUsage: nine-petals [--to NAME] [--from NAME] [--message TEXT | --message-file PATH] [--speed MS] [--no-animation] [--no-color]\n\nNo data is uploaded. Use a local UTF-8 message file for private dedications.\n";
const DEFAULT: &str = "Hello! I wanted to share a little piece of my world with you. It is a pleasure to know you.";
const MAX_MESSAGE_BYTES: u64 = 32_000;

#[derive(Debug, PartialEq)]
struct Options {
    to: String,
    from: String,
    message: String,
    message_file: Option<PathBuf>,
    speed_ms: u64,
    animate: bool,
    color: bool,
}

impl Default for Options {
    fn default() -> Self {
        Self {
            to: String::new(),
            from: String::new(),
            message: DEFAULT.to_string(),
            message_file: None,
            speed_ms: 14,
            animate: true,
            color: true,
        }
    }
}

fn sanitize(text: &str, limit: usize) -> String {
    text.chars()
        .filter(|c| !c.is_control() || *c == '\n' || *c == '\t')
        .take(limit)
        .collect()
}

fn next_value(args: &mut impl Iterator<Item = String>, arg: &str) -> Result<String, String> {
    args.next().ok_or_else(|| format!("missing value for {arg}"))
}

fn parse(args: impl IntoIterator<Item = String>) -> Result<Option<Options>, String> {
    let mut options = Options::default();
    let mut args = args.into_iter();
    let mut explicit_message = false;
    while let Some(arg) = args.next() {
        match arg.as_str() {
            "-h" | "--help" => return Ok(None),
            "--to" => options.to = sanitize(&next_value(&mut args, &arg)?, 100),
            "--from" => options.from = sanitize(&next_value(&mut args, &arg)?, 100),
            "--message" => {
                options.message = sanitize(&next_value(&mut args, &arg)?, 4000);
                explicit_message = true;
            }
            "--message-file" => options.message_file = Some(PathBuf::from(next_value(&mut args, &arg)?)),
            "--speed" => {
                options.speed_ms = next_value(&mut args, &arg)?
                    .parse::<u64>()
                    .map_err(|_| "speed must be an integer from 0 to 100".to_string())?;
                if options.speed_ms > 100 {
                    return Err("speed must be an integer from 0 to 100".into());
                }
            }
            "--no-animation" => options.animate = false,
            "--no-color" => options.color = false,
            _ => return Err(format!("unknown option: {arg}")),
        }
    }
    if explicit_message && options.message_file.is_some() {
        return Err("choose either --message or --message-file".into());
    }
    Ok(Some(options))
}

fn output<W: Write>(writer: &mut W, opts: &Options, animate: bool, color: bool) -> io::Result<()> {
    let gold = if color { "\x1b[38;5;179m" } else { "" };
    let blue = if color { "\x1b[38;5;110m" } else { "" };
    let reset = if color { "\x1b[0m" } else { "" };
    writeln!(writer, "\n{gold}  N I N E   P E T A L S{reset}")?;
    writeln!(writer, "{blue}  Inspired by grace. Written in code.{reset}\n")?;
    writeln!(writer, "{gold}  $ nine-petals greet{reset}")?;
    if !opts.to.is_empty() {
        writeln!(writer, "\n  For {},\n", opts.to)?;
    }
    write!(writer, "  ")?;
    if animate {
        for ch in opts.message.chars() {
            write!(writer, "{ch}")?;
            writer.flush()?;
            if ch != '\n' && opts.speed_ms > 0 {
                thread::sleep(Duration::from_millis(opts.speed_ms));
            }
        }
    } else {
        write!(writer, "{}", opts.message)?;
    }
    writeln!(writer)?;
    if !opts.from.is_empty() {
        writeln!(writer, "\n  With care, {}", opts.from)?;
    }
    writeln!(writer, "\n{blue}  [ complete ]  Made with care.{reset}\n")?;
    writer.flush()
}

fn run() -> Result<(), String> {
    let Some(mut opts) = parse(env::args().skip(1))? else {
        print!("{HELP}");
        return Ok(());
    };
    if let Some(path) = &opts.message_file {
        // Read only an explicitly selected regular local file, with a strict size limit.
        let meta = fs::metadata(path).map_err(|e| format!("cannot read message file: {e}"))?;
        if !meta.is_file() || meta.len() > MAX_MESSAGE_BYTES {
            return Err("message file must be a regular file under 32 KB".into());
        }
        let text = fs::read_to_string(path).map_err(|e| format!("cannot read UTF-8 message file: {e}"))?;
        if text.len() as u64 > MAX_MESSAGE_BYTES {
            return Err("message file must be under 32 KB".into());
        }
        opts.message = sanitize(&text, 4000);
    }
    let stdout = io::stdout();
    let tty = stdout.is_terminal();
    let windows_ansi = !cfg!(windows) || env::var_os("WT_SESSION").is_some() || env::var_os("TERM").is_some();
    let color = opts.color && tty && windows_ansi && env::var_os("NO_COLOR").is_none();
    let animate = opts.animate && tty && env::var_os("NO_ANIMATION").is_none();
    match output(&mut stdout.lock(), &opts, animate, color) {
        Ok(()) => Ok(()),
        Err(error) if error.kind() == io::ErrorKind::BrokenPipe => Ok(()),
        Err(error) => Err(error.to_string()),
    }
}

fn main() -> ExitCode {
    match run() {
        Ok(()) => ExitCode::SUCCESS,
        Err(error) => {
            eprintln!("Nine Petals: {error}\nTry --help.");
            ExitCode::from(2)
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn args(items: &[&str]) -> Vec<String> {
        items.iter().map(|s| s.to_string()).collect()
    }

    #[test]
    fn defaults_and_help() {
        assert_eq!(parse(Vec::new()).unwrap(), Some(Options::default()));
        assert_eq!(parse(args(&["--help"])).unwrap(), None);
    }

    #[test]
    fn text_and_flags() {
        let opts = parse(args(&[
            "--to", "Friend", "--message", "Hello", "--speed", "0", "--no-color", "--no-animation",
        ])).unwrap().unwrap();
        assert_eq!(opts.to, "Friend");
        assert_eq!(opts.message, "Hello");
        assert_eq!(opts.speed_ms, 0);
        assert!(!opts.color && !opts.animate);
    }

    #[test]
    fn rejects_invalid_args() {
        assert!(parse(args(&["--speed", "101"])).is_err());
        assert!(parse(args(&["--to"])).is_err());
        assert!(parse(args(&["--unknown"])).is_err());
        assert!(parse(args(&["--message", "hi", "--message-file", "a.txt"])).is_err());
    }

    #[test]
    fn sanitizes_controls() {
        assert_eq!(sanitize("\x1b[2JHello\x00\n", 100), "[2JHello\n");
        assert_eq!(sanitize("ééé", 2), "éé");
    }

    #[test]
    fn plain_output() {
        let mut out = Vec::new();
        let options = Options { message: "Hello".into(), ..Options::default() };
        output(&mut out, &options, false, false).unwrap();
        let result = String::from_utf8(out).unwrap();
        assert!(result.contains("Hello"));
        assert!(!result.contains('\x1b'));
    }
}
