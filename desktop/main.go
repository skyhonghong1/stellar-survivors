package main

import (
	"embed"
	"fmt"
	"io/fs"
	"mime"
	"net"
	"net/http"
	"os/exec"
	"runtime"
	"time"
)

//go:embed web
var webFiles embed.FS

func openBrowser(url string) {
	switch runtime.GOOS {
	case "windows":
		_ = exec.Command("rundll32", "url.dll,FileProtocolHandler", url).Start()
	case "darwin":
		_ = exec.Command("open", url).Start()
	default:
		_ = exec.Command("xdg-open", url).Start()
	}
}

func main() {
	_ = mime.AddExtensionType(".js", "text/javascript; charset=utf-8")
	_ = mime.AddExtensionType(".mjs", "text/javascript; charset=utf-8")
	_ = mime.AddExtensionType(".css", "text/css; charset=utf-8")
	_ = mime.AddExtensionType(".html", "text/html; charset=utf-8")
	_ = mime.AddExtensionType(".svg", "image/svg+xml")
	_ = mime.AddExtensionType(".webmanifest", "application/manifest+json")

	content, err := fs.Sub(webFiles, "web")
	if err != nil {
		fmt.Println("Failed to load game files:", err)
		return
	}

	mux := http.NewServeMux()
	mux.Handle("/", http.FileServer(http.FS(content)))

	var ln net.Listener
	for port := 41730; port <= 41760; port++ {
		l, listenErr := net.Listen("tcp", fmt.Sprintf("127.0.0.1:%d", port))
		if listenErr == nil {
			ln = l
			break
		}
	}
	if ln == nil {
		fmt.Println("Could not find a free local port. Close other copies and try again.")
		return
	}

	url := "http://" + ln.Addr().String() + "/"
	fmt.Println("============================================================")
	fmt.Println("  Stellar Survivors - Portable Edition")
	fmt.Println("============================================================")
	fmt.Println("  Game address :", url)
	fmt.Println("  Keep this window open while playing.")
	fmt.Println("  Close this window to quit the local game server.")
	fmt.Println("============================================================")

	go func() {
		time.Sleep(300 * time.Millisecond)
		openBrowser(url)
	}()

	if serveErr := http.Serve(ln, mux); serveErr != nil {
		fmt.Println("Local server stopped:", serveErr)
	}
}
