package main

import (
	"embed"
	"io/fs"
	"log"

	"paper/config"

	"github.com/wailsapp/wails/v2"
	"github.com/wailsapp/wails/v2/pkg/options"
	"github.com/wailsapp/wails/v2/pkg/options/assetserver"
)

//go:embed all:frontend/dist
var frontend embed.FS

func desktopOptions(bundle fs.FS) (*options.App, error) {
	// 让 WebView 的根路径直接对应构建产物，启动时无需开发服务器。
	assets, err := fs.Sub(bundle, "frontend/dist")
	if err != nil {
		return nil, err
	}
	if _, err := fs.ReadFile(assets, "index.html"); err != nil {
		return nil, err
	}
	return &options.App{
		Title:       config.Title,
		Width:       config.Width,
		Height:      config.Height,
		MinWidth:    config.MinWidth,
		MinHeight:   config.MinHeight,
		AssetServer: &assetserver.Options{Assets: assets},
	}, nil
}

func main() {
	app, err := desktopOptions(frontend)
	if err != nil {
		log.Fatal("Failed to load the embedded frontend: ", err)
	}
	if err := wails.Run(app); err != nil {
		log.Fatal("Failed to start Paper: ", err)
	}
}
