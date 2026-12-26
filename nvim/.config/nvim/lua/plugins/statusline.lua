-- return { 'echasnovski/mini.statusline', version = false, opts={} }
return {
  "nvim-lualine/lualine.nvim",
  config = function()
    -- derive lualine's theme from tokyonight so the statusbar follows
    -- our ghostty-matching background (#20242b)
    local colors = require('tokyonight.colors').setup({ style = 'night' })
    local bg = '#20242b'     -- main background (matches ghostty)
    local bg_alt = '#191d23' -- slightly darker, for inactive sections
    local fg = '#e6e6e6'      -- near-white text

    local theme = {
      normal = {
        a = { bg = colors.blue, fg = colors.bg, gui = 'bold' },
        b = { bg = bg_alt, fg = fg },
        c = { bg = bg, fg = fg },
      },
      insert = {
        a = { bg = colors.green, fg = colors.bg, gui = 'bold' },
        b = { bg = bg_alt, fg = fg },
        c = { bg = bg, fg = fg },
      },
      visual = {
        a = { bg = colors.magenta, fg = colors.bg, gui = 'bold' },
        b = { bg = bg_alt, fg = fg },
        c = { bg = bg, fg = fg },
      },
      replace = {
        a = { bg = colors.red, fg = colors.bg, gui = 'bold' },
        b = { bg = bg_alt, fg = fg },
        c = { bg = bg, fg = fg },
      },
      command = {
        a = { bg = colors.yellow, fg = colors.bg, gui = 'bold' },
        b = { bg = bg_alt, fg = fg },
        c = { bg = bg, fg = fg },
      },
      inactive = {
        a = { bg = bg, fg = colors.fg_dark },
        b = { bg = bg, fg = colors.fg_dark },
        c = { bg = bg, fg = colors.fg_dark },
      },
    }

    require('lualine').setup({
      options = {
        theme = theme,
        globalstatus = true,
      },
      sections = {
        lualine_b = {'branch'},
        lualine_c = {
          {
            'tabs',
            mode = 2,
            path = 1,
            max_length = vim.o.columns,
            use_mode_colors = true,
            tabs_color = {
              active = { fg = colors.black, bg = colors.blue, gui='bold' },
              inactive = { fg = colors.fg_dark, bg = colors.bg_dark }
            }
          },
        },
        lualine_x = {'diagnostics', 'diff'},
        lualine_y = {'encoding','filesize', 'filetype'}
      },
    })
  end
}
