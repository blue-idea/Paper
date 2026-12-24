package main

import (
	"io/fs"
	"regexp"
	"testing"
	"testing/fstest"
)

func TestEmbeddedLibrary(t *testing.T) {
	// 构建后逐个核对入口引用，避免只打包 HTML 导致离线白屏。
	app, err := desktopOptions(frontend)
	if err != nil {
		t.Fatal(err)
	}
	if app.Title != "Paper" || app.AssetServer == nil {
		t.Fatal("Paper window or asset server missing")
	}
	assets := app.AssetServer.Assets
	html, err := fs.ReadFile(assets, "index.html")
	if err != nil {
		t.Fatal(err)
	}
	for _, ext := range []string{"js", "css"} {
		refs := regexp.MustCompile(`(?:src|href)="/(assets/[^"]+\.`+ext+`)"`).FindAllSubmatch(html, -1)
		if len(refs) == 0 {
			t.Fatalf("missing local %s reference", ext)
		}
		for _, ref := range refs {
			if file, err := fs.Stat(assets, string(ref[1])); err != nil || file.Size() == 0 {
				t.Fatalf("missing or empty asset %s: %v", ref[1], err)
			}
		}
	}
}

func TestMissingEntrypoint(t *testing.T) {
	// 占位目录可以通过嵌入编译，但没有首页时不得创建空白窗口。
	placeholder := fstest.MapFS{"frontend/dist/.gitkeep": {}}
	if app, err := desktopOptions(placeholder); err == nil || app != nil {
		t.Fatal("missing index.html must prevent startup")
	}
}
